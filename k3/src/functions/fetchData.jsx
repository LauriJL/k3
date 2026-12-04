// Firebase, one-time data fetch utility
import { getDatabase, ref, get } from "firebase/database";

const FetchData = async (setItems, cat, year, asc) => {
  if (!year) {
    setItems([]);
    return;
  }

  const db = getDatabase();
  const dbRef = ref(db, `${cat}/${year}`); // Reference to data

  try {
    const snapshot = await get(dbRef);
    const data = snapshot.val();
    if (data) {
      const formattedData = Object.keys(data)
        .sort((a, b) => new Date(data[a].maksupvm) - new Date(data[b].maksupvm)) // Sort by maksupvm
        .map((key) => ({ id: key, ...data[key] }));
      if (asc) {
        formattedData.reverse(); // Reverse to get descending order
      }
      setItems(formattedData);
    } else {
      setItems([]);
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    setItems([]);
  }
};
export default FetchData;
