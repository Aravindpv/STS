"use client";

import React, { useState,useMemo } from "react";
import { MaterialReactTable } from "material-react-table";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { ReactTransliterate } from "react-transliterate";

import {
  Radio,
  RadioGroup,
  FormControlLabel,
  Box,
} from "@mui/material";

const normalizeText = (text = "") =>
  String(text).normalize("NFC").toLowerCase().trim();


const ReusableTable = ({
  title,
  columns = [],
  data = [],
  enableBottomToolbar = true,
  enableStickyHeader = true,
  loading = false,
  handleExportExcel,
  button = false,
  onclickAction,
  columnOrder = [],
  defaultSorting = [],

 /* ✅ Sticky by column name */
  stickyLeftColumns = [],   // array of accessorKey / id
  stickyRightColumns = [],  // array of accessorKey / id
}) => {
  const [sorting, setSorting] = useState(defaultSorting);

  const [lang, setLang] = useState("te");
  const [search, setSearch] = useState("");

  /* ✅ MANUAL DATA FILTER (100% RELIABLE) */
  const filteredData = useMemo(() => {
    if (!search) return data;

    const keyword = normalizeText(search);

    return data.filter((row) =>
      Object.values(row).some((value) => {
        if (!value) return false;
        return normalizeText(value).includes(keyword);
      })
    );
  }, [data, search]);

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
      style={{ width: "100%", overflowX: "auto", overflowY: "hidden" }}
    >
      {title == "Content" || title && (
        <h4 className="table-title">
          {title}
          {button && (
            <button
              className="btn btn-success btn_color f-14 float-end"
              style={{ marginTop: "-6px" }}
              onClick={onclickAction}
            >
              UPLOAD AUDIO FILE
            </button>
          )}
        </h4>
      )}

      <MaterialReactTable
        getRowId={(row) => String(row.keywordId || row.keyword)}
        columns={columns}
        data={filteredData}

        /* Toolbar */
       
        renderTopToolbarCustomActions={() => (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end", // ✅ move everything to right
            alignItems: "center",
            width: "100%",              // ✅ must be full width
            gap: 2,
            px: 2,
            py: 1,
            overflow: "visible",        // ✅ for Telugu dropdown
            position: "relative",
          }}
        >
          {/* 🌐 Language Toggle */}
          <RadioGroup
            row
            value={lang}
            onChange={(e) => {
              setLang(e.target.value);
              setSearch("");
            }}
          >
            <FormControlLabel
              value="te"
              control={<Radio size="small"  
                sx={{
                      '& .MuiSvgIcon-root': {
                        fontSize: 18,
                      },
                    }}
              />}
              label="తెలుగు"
              className="labelsizeCls"
              
            />
            <FormControlLabel
              value="en"
              control={<Radio size="small" 
              sx={{
                      '& .MuiSvgIcon-root': {
                        fontSize: 18,
                      },
                    }}
              />}
              label="English"
              className="labelsizeCls"
            />
          </RadioGroup>

          {/* 🔍 Search */}
          {lang === "te" ? (
            <div style={{ position: "relative", overflow: "visible" }}>
              <ReactTransliterate
                value={search}
                onChangeText={setSearch}
                lang="te"
                placeholder="Type English → తెలుగు"
                style={{
                  minWidth: 260,
                  padding: "6px 10px",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  fontSize: "14px",
                }}
              />
            </div>
          ) : (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search English"
              style={{
                minWidth: 260,
                padding: "6px 10px",
                borderRadius: 6,
                border: "1px solid #ccc",
                fontSize: "14px",
              }}
            />
          )}

          {/* 📥 Export Icon */}
          {typeof handleExportExcel === "function" && (
            <button
              onClick={handleExportExcel}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid #16a34a",
                background: "#ecfdf5",
                color: "#166534",
                cursor: "pointer",
                height: "36px",
              }}
            >
              <FileDownloadIcon sx={{ fontSize: 18 }} />
            </button>
          )}
        </Box>
      )}



        /* Features */
        enableTopToolbar={!(data.length < 10 ||  title === "Sentiment Analysis")}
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
        enableGlobalFilter={false}
        autoResetPageIndex={false}
        autoResetSorting={false}
        autoResetExpanded={false}

        /* State */
        onSortingChange={setSorting}
        state={{ isLoading: loading, sorting }}

        /* Column Ordering */
        initialState={{
          showGlobalFilter: false,
          pagination: { pageIndex: 0, pageSize: 10 },
           
          ...(columnOrder.length > 0 && { columnOrder }),
        }}

        /* Table Styles */
        muiTablePaperProps={{
          sx: { width: "100%", boxShadow: "none", border: "1px solid #e5e7eb",minWidth: "1000px"},
        }}

        muiTableContainerProps={{
          sx: {
            maxHeight: "500px",
            overflowX: "auto",
            overflowY: "auto",
            WebkitOverflowScrolling: "touch", // ✅ iOS smooth scroll
          },
        }}

        /* BODY CELL STYLES (FIXED INDEXING) */
       muiTableBodyCellProps={({ column }) => {
          const stickyStyle = getStickyStyleByColumnName(
            column,
            stickyLeftColumns,
            stickyRightColumns
          );
          return {
           align: title === "" ? 'left' : 'center',
            sx: {
              ...stickyStyle,
              zIndex: stickyStyle.position ? 2 : 1,
              backgroundColor: stickyStyle.position ? "#fff" : undefined,
              whiteSpace: "normal", padding:"10px", fontSize:"13px",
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

        muiTopToolbarProps={{
          sx: {
            overflow: "visible !important",
            position: "relative",
            zIndex: 5,
          },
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

export default ReusableTable;
