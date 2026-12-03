// React
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// Redux
import { useSelector } from "react-redux";
// Bootstrap
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import Container from "react-bootstrap/Container";
import Stack from "react-bootstrap/Stack";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
// Components
import CrudModal from "./invoiceCrudModal";
// Functions
import FetchUnpaid from "../functions/fetchUnpaid";
import { formatDate } from "../utils/dateFormat";

const TulevatLaskut2 = () => {
  // Redux
  const logged = useSelector((state) => state.auth.logged);
  const selectedYear = useSelector((state) => state.year.selectedYear);

  // Navigation
  const navigate = useNavigate();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  // Modals
  const [selectedId, setSelectedId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState("");

  // Pagination items
  // Items
  const [items, setItems] = useState([]);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = items.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    if (logged) {
      FetchUnpaid(setItems, selectedYear);
    }
  }, [logged, selectedYear]);

  const renderTableRows = () =>
    currentItems.map((item) => (
      <tr key={item.id}>
        <td>{item.saaja}</td>
        <td>{item.summa}</td>
        <td>{formatDate(item.erapvm)}</td>
        <td>{formatDate(item.maksupvm)}</td>
        <td>{item.maksuluokka}</td>
        <td>{item.huom}</td>
        <td key={item.id}>
          <Button
            variant="outline-primary"
            onClick={() => handleShowModal(item.id, "updateInvoice")}
          >
            Muokkaa
          </Button>
        </td>
        <td>
          {" "}
          <Button
            variant="outline-danger"
            onClick={() => handleShowModal(item.id, "deleteInvoice")}
          >
            Poista
          </Button>
        </td>
      </tr>
    ));

  const renderPagination = () => {
    const totalPages = Math.ceil(items.length / itemsPerPage);
    let itemsArray = [];
    for (let number = 1; number <= totalPages; number++) {
      itemsArray.push(
        <Pagination.Item
          key={number}
          active={number === currentPage}
          onClick={() => setCurrentPage(number)}
        >
          {number}
        </Pagination.Item>,
      );
    }
    return <Pagination>{itemsArray}</Pagination>;
  };

  // Modal actions
  const handleShowModal = (id, modalName) => {
    setModalName(modalName);
    setSelectedId(id);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedId(null); // Clear the selected ID
    FetchUnpaid(setItems, selectedYear); // Refresh the items after closing the modal
  };

  // Number of items displayed
  const handleItemsPerPage = (event) => {
    setItemsPerPage(Number(event.target.value));
  };

  return (
    <Container className="p-5">
      <Stack gap={3}>
        <div>
          <h3>Tulevat laskut {selectedYear}</h3>
        </div>
        {logged ? (
          <Form onChange={handleItemsPerPage}>
            <div>
              {["radio"].map((type) => (
                <div key={`inline-${type}`} className="mb-3">
                  {"Näytä "}
                  <Form.Check
                    inline
                    label="5"
                    name="group1"
                    type={type}
                    id={`inline-${type}-2`}
                    value="5"
                  />
                  <Form.Check
                    inline
                    label="10"
                    name="group1"
                    type={type}
                    id={`inline-${type}-2`}
                    value="10"
                  />
                  <Form.Check
                    inline
                    label="kaikki"
                    name="group1"
                    type={type}
                    id={`inline-${type}-3`}
                    value="10000"
                  />
                </div>
              ))}
            </div>
          </Form>
        ) : null}
        {logged ? (
          <div>
            <div>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Saaja</th>
                    <th>Summa €</th>
                    <th>Eräpäivä</th>
                    <th>Maksupäivä</th>
                    <th>Maksuluokka</th>
                    <th>Huom</th>
                    <th></th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>{renderTableRows()}</tbody>
              </Table>
            </div>
            <Button
              variant="primary"
              onClick={() => handleShowModal(null, "createInvoice")}
            >
              Lisää uusi lasku
            </Button>
            &nbsp;&nbsp;
            <Button variant="secondary" onClick={() => navigate("/totals")}>
              Takaisin
            </Button>
          </div>
        ) : (
          <div>
            <h4>Ei tietoja näytettävänä.</h4>
            <p>Ole hyvä ja kirjaudu sisään.</p>
          </div>
        )}
      </Stack>
      {logged ? (
        <Stack>
          <Row className="justify-content-md-center">
            <Col xs lg="2"></Col>
            <Col xs lg="2">
              {renderPagination()}
            </Col>
            <Col xs lg="2"></Col>
          </Row>
        </Stack>
      ) : null}
      <CrudModal
        modalName={modalName}
        id={selectedId}
        show={showModal}
        onClose={handleCloseModal}
      />
    </Container>
  );
};

export default TulevatLaskut2;
