// React
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// Redux
import { useSelector } from "react-redux";
// Realtime database
import { mydatabase } from "../firebase/firebase_config";
import { ref, onValue } from "firebase/database";
// Bootstrap
import Table from "react-bootstrap/Table";
import Container from "react-bootstrap/Container";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
// Components
import FetchData from "../functions/fetchData";
import calculateCategorySums from "../functions/categorySums";
import BalanceCrudModal from "./balanceCrudModal";
import { formatDate } from "../utils/dateFormat";
// Chart components
import { BarChart } from "./barChart";
import { PieChart } from "./pieChart";

const Totals = () => {
  // Redux
  const logged = useSelector((state) => state.auth.logged);
  const selectedYear = useSelector((state) => state.year.selectedYear);
  const needsRefresh = useSelector((state) => state.refresh.needsRefresh);
  // Items
  const [items, setItems] = useState([]);
  const [incomeTotalRaw, setIncomeTotalRaw] = useState([]);
  const [incomeTotal, setIncomeTotal] = useState(0);
  const navigate = useNavigate();
  const catExp = "menot";
  const catInc = "tulot";
  const [expenditureTotal, setExpenditureTotal] = useState(0);
  const [upcomingTotal, setUpcomingTotal] = useState(0);
  const [balance, setBalance] = useState(0);
  const [prevYrBalance, setPrevYrBalance] = useState(0);
  const [pvm, setPvm] = useState("");
  // Modals
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState("");

  useEffect(() => {
    // Fetch data when category or selected year changes, or when a refresh is needed
    FetchData(setItems, catExp, selectedYear);
    FetchData(setIncomeTotalRaw, catInc, selectedYear);
    // return () => mydatabase.ref("menot").off(); // Cleanup subscription
  }, [catExp, catInc, selectedYear, needsRefresh]);

  // Previous year balance
  useEffect(() => {
    const prevYear = selectedYear - 1;
    const balanceRef = ref(mydatabase, `loppusaldo/${prevYear}/saldo`);
    return onValue(balanceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setPrevYrBalance(data);
      } else {
        setPrevYrBalance(0);
      }
    });
  }, [selectedYear]);

  // Balance

  // Recalculate expenditure/upcoming totals when items change (no state updates in render)
  useEffect(() => {
    const paidInvoices = items.filter(
      (item) => item.maksupvm && item.maksupvm.length > 0,
    );
    const reducedDataPaid = Object.values(calculateCategorySums(paidInvoices));
    const expenditure = reducedDataPaid.reduce((accumulator, obj) => {
      return accumulator + parseFloat(obj.summa || 0);
    }, 0);
    setExpenditureTotal(expenditure);

    const upcomingInvoices = items.filter(
      (item) => !item.maksupvm || item.maksupvm.length === 0,
    );

    const reducedDataUpcoming = Object.values(
      calculateCategorySums(upcomingInvoices),
    );

    const upcoming = reducedDataUpcoming.reduce((accumulator, obj) => {
      return accumulator + parseFloat(obj.summa || 0);
    }, 0);
    setUpcomingTotal(upcoming);
  }, [items]);

  useEffect(() => {
    const balanceRef = ref(mydatabase, `saldo/${selectedYear}`);
    return onValue(balanceRef, (snapshot) => {
      const data = snapshot.val();
      if (data != null) {
        setBalance(data.saldo);
        setPvm(data.pvm);
      } else {
        setBalance(0);
        setPvm("");
      }
    });
  }, [selectedYear]);

  useEffect(() => {
    if (incomeTotalRaw.length > 0) {
      const total = incomeTotalRaw.reduce((accumulator, obj) => {
        return accumulator + parseFloat(obj.summa || 0);
      }, 0);
      setIncomeTotal(total);
    } else {
      setIncomeTotal(0);
    }
  }, [incomeTotalRaw]);

  // Modal actions
  const handleShowModal = (id, modalName) => {
    setModalName(modalName);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const TableComponent = ({ data }) => {
    // Include only invoices that have been paid
    const paidInvoices = data.filter(
      (item) => item.maksupvm && item.maksupvm.length > 0,
    );
    const reducedDataPaid = Object.values(calculateCategorySums(paidInvoices)); // Apply reducer function

    return (
      <Container className="p-5">
        {logged ? (
          <div className="container-fluid-totals">
            <div>
              <h3>Menot maksuluokittain {selectedYear}</h3>
            </div>
            <div className="row">
              <div className="col-md-8">
                {" "}
                <Col>
                  {" "}
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Maksuluokka</th>
                        <th>Summa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reducedDataPaid.map((item, index) => (
                        <tr key={index}>
                          <td>{item.luokka}</td>
                          <td>{item.summa.toFixed(2)}</td>
                          <td key={item.luokka}>
                            <th>
                              <Button
                                variant="outline-primary"
                                onClick={() =>
                                  navigate(`/laskutluokittain/${item.luokka}`)
                                }
                              >
                                Näytä kaikki
                              </Button>
                            </th>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Col>
              </div>
              <div className="col-md-4 d-flex flex-column align-items-top">
                <h4>
                  <b>Saldo:</b> {balance}
                  &nbsp;&nbsp;&nbsp;
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => handleShowModal(0, "updateBalance")}
                  >
                    Päivitä
                  </Button>
                </h4>
                <h6>
                  <b>Tulot:</b> {incomeTotal.toFixed(2)}
                </h6>
                <h6>
                  <b>{selectedYear - 1} loppusaldo:</b> {prevYrBalance}
                </h6>
                <h6>
                  <b>Tulot + {selectedYear - 1} loppusaldo:</b>{" "}
                  {(
                    parseFloat(incomeTotal || 0) +
                    parseFloat(prevYrBalance || 0)
                  ).toFixed(2)}
                </h6>
                <h6>
                  <b>Menot:</b> {expenditureTotal.toFixed(2)}
                </h6>
                <h6>
                  <b>Tulevat menot:</b> {upcomingTotal.toFixed(2)}
                  &nbsp;&nbsp;&nbsp;
                  {upcomingTotal > 0 ? (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => navigate("/tulevatlaskut")}
                    >
                      Näytä
                    </Button>
                  ) : null}
                </h6>

                <h6>
                  <b>Erotus:</b>{" "}
                  {(
                    parseFloat(incomeTotal || 0) +
                    parseFloat(prevYrBalance || 0) -
                    parseFloat(expenditureTotal || 0)
                  ).toFixed(2)}
                </h6>
                <p>
                  <b>Tiedot päivitetty</b> {formatDate(pvm)}
                </p>
              </div>
            </div>
            <div className="row-bar">
              <div className="col-md-8 d-flex">
                <BarChart
                  expenditureTotal={expenditureTotal}
                  incomeTotal={incomeTotal}
                  diff={
                    incomeTotal +
                    parseFloat(prevYrBalance || 0) -
                    parseFloat(expenditureTotal || 0).toFixed(2)
                  }
                  options={{ responsive: true, maintainAspectRatio: false }}
                />
              </div>
              <div className="col-md-4 d-flex flex-column align-items-center">
                <Col>
                  <PieChart
                    arr={reducedDataPaid}
                    expenditureTotal={expenditureTotal}
                  />
                </Col>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h3>Menot maksuluokittain {selectedYear}</h3>
            <p>Ei tietoja näytettävänä.</p>
            <p>Ole hyvä ja kirjaudu sisään.</p>
          </div>
        )}
        {modalName === "updateBalance" && (
          <BalanceCrudModal
            modalName={modalName}
            show={showModal}
            onClose={handleCloseModal}
          />
        )}
      </Container>
    );
  };

  return (
    <div>
      <TableComponent data={items} />
    </div>
  );
};

export default Totals;
