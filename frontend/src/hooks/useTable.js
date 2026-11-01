import { useMemo, useState, useEffect } from "react";

export default function useTable(data = [], initialPageSize = 10) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sort, setSort] = useState({
    key: "",
    direction: "asc",
  });

  useEffect(() => {
    setPage(1);
  }, [search, pageSize]);

  const filteredData = useMemo(() => {
    return data.filter((item) =>
      Object.values(item).some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    );
  }, [data, search]);

  const sortedData = useMemo(() => {
    if (!sort.key) return filteredData;

    return [...filteredData].sort((a, b) => {
      const first = String(a[sort.key] ?? "").toLowerCase();
      const second = String(b[sort.key] ?? "").toLowerCase();

      return sort.direction === "asc"
        ? first.localeCompare(second)
        : second.localeCompare(first);
    });
  }, [filteredData, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedData.length / pageSize)
  );

  const paginatedData = sortedData.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const changeSort = (key) => {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  return {
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    sort,
    changeSort,
    filteredData,
    sortedData,
    paginatedData,
    totalPages,
  };
}