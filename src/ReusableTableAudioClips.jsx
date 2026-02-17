"use client";

import React, { useState } from "react";
import { MaterialReactTable } from "material-react-table";

const ReusableTableAudioClips = ({
  title,
  columns = [],
  data = [],
  enableStickyHeader = true,
  loading = false,
  columnOrder = [],
  defaultSorting = [],

 /* ✅ Sticky by column name */
  stickyLeftColumns = [],   // array of accessorKey / id
  stickyRightColumns = [],  // array of accessorKey / id
}) => {
  const [sorting, setSorting] = useState(defaultSorting);

  /* ----------------------------------------
     SORTING
  ---------------------------------------- */
  

  const getStickyStyleByColumnName = (
  column,
  stickyLeftCols,
  stickyRightCols,
  columnWidth = 160
) => {
  const leftIndex = stickyLeftCols.indexOf(column.id);
  const rightIndex = stickyRightCols.indexOf(column.id);

  if (leftIndex !== -1) {
    return {
      position: "sticky",
      left: leftIndex * columnWidth,
    };
  }

  if (rightIndex !== -1) {
    return {
      position: "sticky",
      right:
        (stickyRightCols.length - rightIndex - 1) * columnWidth,
    };
  }

  return {};
};



  return (
    <div
      className="reusable-table-wrapper"
      style={{ width: "100%" }}
    >
      {title && (
        <h4 className="table-title">
          CAMPAIGN NAME :
          <span style={{ color: "green" }}> {title} </span>
          Audio Clips
        </h4>
      )}

      <MaterialReactTable
        getRowId={(row) => row.id}
        columns={columns}
        data={data}

        

        /* Features */
        enableTopToolbar={true}
        enableBottomToolbar={data.length > 10 ? true : false}
        enablePagination={data.length > 10 ? true : false}
        enableSorting
        enableSortingRemoval={false} // 🔥 IMPORTANT
        enableStickyHeader={enableStickyHeader}
        enableStickyFooter
        enableColumnActions={false}
        enableColumnFilters={false}
        enableDensityToggle={false}
        enableFullScreenToggle={false}
        enableHiding={false}
        enableColumnResizing={false}
        enableGlobalFilter
        autoResetPageIndex={false}
        autoResetSorting={false}
        autoResetExpanded={false}

        /* State */
        onSortingChange={setSorting}
        state={{ isLoading: loading, sorting }}

        /* Column Ordering */
        initialState={{
          showGlobalFilter: true,
          pagination: { pageIndex: 0, pageSize: 10 },
           
          ...(columnOrder.length > 0 && { columnOrder }),
        }}

        /* Table Styles */
        muiTablePaperProps={{
          sx: { width: "100%", boxShadow: "none", border: "1px solid #e5e7eb" },
        }}

        muiTableContainerProps={{
          sx: { maxHeight: "500px", overflowX: "auto", overflowY: "auto" },
        }}

        /* BODY CELL STYLES (FIXED INDEXING) */
       muiTableBodyCellProps={({ column }) => {
          const stickyStyle = getStickyStyleByColumnName(
            column,
            stickyLeftColumns,
            stickyRightColumns
          );
          return {
         
            sx: {
              ...stickyStyle,
              zIndex: stickyStyle.position ? 2 : 1,
              backgroundColor: stickyStyle.position ? "#fff" : undefined,
              whiteSpace: "nowrap", textAlign: "center", padding:"10px", fontSize:"13px",
               ...(column.id === "statusName" && {
                  borderRight: "1px solid #ddd",
                }),
                /*...(column.id === "keywordCnt" && {
                  borderLeft: "1px solid #ddd",
                }),*/
            },
          };
        }}



        /* HEADER CELL STYLES (FIXED INDEXING) */
       muiTableHeadCellProps={({ column }) => {
          const stickyStyle = getStickyStyleByColumnName(
            column,
            stickyLeftColumns,
            stickyRightColumns
          );

          return {
            align: 'center',
            sx: {
              ...stickyStyle,
              zIndex: 4,
              backgroundColor: stickyStyle.position ? "#e2e2e2" : "#e2e2e2",
              fontWeight: "bold", textAlign: "center", whiteSpace: "nowrap", textTransform:"uppercase", fontSize:"12px",
                ...(column.id === "statusName" && {
                  borderRight: "1px solid #ddd",
                }),
            },
          };
        }}



        muiPaginationProps={{
          rowsPerPageOptions: [10, 25, 50, 100],
          showFirstButton: true,
          showLastButton: true,
        }}
      />
    </div>
  );
};

export default ReusableTableAudioClips;
