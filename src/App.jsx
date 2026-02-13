import { useState,useEffect } from 'react'
import './App.css'

import { makeClient } from "@uwdata/mosaic-core";
// import { Query } from "@uwdata/mosaic-sql";

/** Show the number of rows in the table.
 * If a `selection` is provided, show the filtered number of rows as well. */
export function Count({ coordinator, table, selection }) {

  const [totalCount, setTotalCount] = useState(null);
  const [filteredCount, setFilteredCount] = useState(null);
  const [isError, setIsError] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const client = makeClient({
      coordinator,
      selection,
      prepare: async () => {
        const result = await coordinator.query(
          `select count(1) from ${table}`
        );
        setTotalCount(result.get(0).count);
      },
      query: (predicate) => {
        return `select count(1) from ${table} where ${predicate}`
      },
      queryResult: (data) => {
        setFilteredCount(data.get(0).count);
        setIsError(false);
        setIsPending(false);
      },
      queryPending: () => {
        setIsPending(true);
        setIsError(false);
      },
      queryError: () => {
        setIsPending(false);
        setIsError(true);
      },
    });

    return () => {
      client.destroy();
    };
  }, [coordinator, table, selection]);

  return (
    <div>
      {filteredCount} / {totalCount}
      {isPending ? "(pending)" : ""}
      {isError ? "(error)" : ""}
    </div>
  );
}

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>Citation Dataset</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <Count></Count>
      </div>
    </>
  )
}

export default App
