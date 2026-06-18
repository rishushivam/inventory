import { Filter } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { productApi } from "../api/productApi";
import { stockApi } from "../api/stockApi";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import Pagination from "../components/Pagination";
import SortButton from "../components/SortButton";
import { formatDate } from "../utils/formatDate";
import { getErrorMessage } from "../utils/getErrorMessage";
import { nextSort, sortData } from "../utils/sortData";

const pageSize = 10;

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({ key: "created_at", direction: "desc" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const productById = useMemo(() => Object.fromEntries(products.map((product) => [product.id, product])), [products]);

  const filteredTransactions = useMemo(() => {
    if (filter === "ALL") return transactions;
    return transactions.filter((transaction) => transaction.transaction_type === filter);
  }, [filter, transactions]);

  const sortedTransactions = useMemo(() => {
    return sortData(filteredTransactions, sortConfig, {
      product: (transaction) => {
        const product = productById[transaction.product_id];
        return product ? `${product.sku} ${product.name}` : `Product #${transaction.product_id}`;
      },
    });
  }, [filteredTransactions, productById, sortConfig]);

  const paginatedTransactions = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedTransactions.slice(start, start + pageSize);
  }, [page, sortedTransactions]);

  useEffect(() => {
    setPage(1);
  }, [filter, sortConfig]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [transactionResponse, productResponse] = await Promise.all([
        stockApi.transactions(),
        productApi.list(),
      ]);
      setTransactions(transactionResponse.data);
      setProducts(productResponse.data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load transactions."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const sort = (key) => setSortConfig(nextSort(sortConfig, key));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">Review stock movement history.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="block min-w-48">
            <span className="field-label flex items-center gap-2">
              <Filter size={16} />
              Type
            </span>
            <select className="field-input" value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="ALL">All</option>
              <option value="STOCK_IN">STOCK_IN</option>
              <option value="STOCK_OUT">STOCK_OUT</option>
            </select>
          </label>
          <button type="button" className="btn-secondary" onClick={loadData} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={loadData} /> : null}

      {loading ? (
        <LoadingState label="Loading transactions..." />
      ) : sortedTransactions.length ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th><SortButton label="Date" sortKey="created_at" sortConfig={sortConfig} onSort={sort} /></th>
                <th><SortButton label="Product" sortKey="product" sortConfig={sortConfig} onSort={sort} /></th>
                <th><SortButton label="Type" sortKey="transaction_type" sortConfig={sortConfig} onSort={sort} /></th>
                <th><SortButton label="Quantity" sortKey="quantity" sortConfig={sortConfig} onSort={sort} /></th>
                <th><SortButton label="Before" sortKey="before_quantity" sortConfig={sortConfig} onSort={sort} /></th>
                <th><SortButton label="After" sortKey="after_quantity" sortConfig={sortConfig} onSort={sort} /></th>
                <th>Performed By</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {paginatedTransactions.map((transaction) => {
                const product = productById[transaction.product_id];
                return (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.created_at)}</td>
                    <td className="font-medium text-stone-950">{product ? `${product.sku} - ${product.name}` : `Product #${transaction.product_id}`}</td>
                    <td>
                      <Badge tone={transaction.transaction_type === "STOCK_IN" ? "green" : "blue"}>
                        {transaction.transaction_type}
                      </Badge>
                    </td>
                    <td>{transaction.quantity}</td>
                    <td>{transaction.before_quantity}</td>
                    <td>{transaction.after_quantity}</td>
                    <td>{transaction.performed_by || "-"}</td>
                    <td>{transaction.note || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination page={page} pageSize={pageSize} totalItems={sortedTransactions.length} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState title="No transactions found" message="Stock in and stock out activity will appear here." />
      )}
    </div>
  );
}
