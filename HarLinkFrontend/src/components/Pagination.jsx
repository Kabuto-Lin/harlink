const Pagination = ({
  totalItems,
  itemsPerPageOptions,
  onPageChange,
  currentPage,
  itemsPerPage,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (newPage) => {
    // 傳遞新頁碼和每頁數量
    onPageChange(newPage, itemsPerPage);
  };

  const handleItemsPerPageChange = (e) => {
    // 更新每頁數量時，重置頁碼為 1
    const newItemsPerPage = parseInt(e.target.value);
    onPageChange(1, newItemsPerPage);
  };

  const renderPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`rounded px-3 py-1 mx-1 ${currentPage === i ? 'bg-primary text-white' : 'bg-gray-200'}`}
        >
          {i}
        </button>,
      );
    }
    return pageNumbers;
  };

  const buttonClassName =
    'rounded px-3 py-1 mx-1 bg-gray-200 disabled:opacity-50 hover:bg-primary hover:text-white';

  return (
    <div className="flex items-center justify-around mt-4">
      <div>
        <span className="hidden lg:inline-block">總計 {totalItems} 筆，</span>共 {totalPages} 頁
      </div>
      <div>
        <button
          onClick={() => handlePageChange(1)}
          disabled={currentPage === 1}
          className={buttonClassName}
        >
          <span className="hidden lg:inline-block">首頁</span>
          <span className="inline-block lg:hidden">{`<<`}</span>
        </button>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={buttonClassName}
        >
          <span className="hidden lg:inline-block">上一頁</span>
          <span className="inline-block lg:hidden">{`<`}</span>
        </button>
        {renderPageNumbers()}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={buttonClassName}
        >
          <span className="hidden lg:inline-block">下一頁</span>
          <span className="inline-block lg:hidden">{`>`}</span>
        </button>
        <button
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={buttonClassName}
        >
          <span className="hidden lg:inline-block">末頁</span>
          <span className="inline-block lg:hidden">{`>>`}</span>
        </button>
      </div>
      <div>
        <span>每頁顯示：</span>
        <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="ml-2">
          {itemsPerPageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span> 筆資料</span>
      </div>
    </div>
  );
};

export default Pagination;
