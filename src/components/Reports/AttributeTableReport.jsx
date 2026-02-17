import React, { useMemo } from "react";
import { MaterialReactTable } from "material-react-table";
import { Box, Tooltip, Button } from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";

/* ================= HEADER WITH TOOLTIP ================= */
const HeaderWithTooltip = ({ title }) => (
  <Tooltip title={title} arrow placement="top">
    <span
      style={{
        display: "inline-block",
        maxWidth: 180,
        whiteSpace: "normal",
        wordBreak: "break-word",
        lineHeight: 1.25,
        fontWeight: 700,
        textAlign: "center",
        fontSize: "11px",
        padding: "2px 4px",
      }}
    >
      {title.length > 25 ? `${title.slice(0, 25)}…` : title}
    </span>
  </Tooltip>
);

const tableBorderSX = {
  "& .MuiTableCell-root": {
    borderRight: "1px solid #e0e0e0",
    borderBottom: "1px solid #e0e0e0",
  },
  "& .MuiTableCell-head": {
    borderBottom: "2px solid #cfd8dc",
    backgroundColor: "#f9fafb",
  },
  "& .MuiTableRow-root:last-of-type .MuiTableCell-root": {
    borderBottom: "1px solid #cfd8dc",
  },
};


/* ================= SENTIMENT COLORS ================= */
const SENTIMENT_STYLE = {
  positive: { bg: "#e8f5e9", color: "#2e7d32" },
  negative: { bg: "#fdecea", color: "#c62828" },
  neutral: { bg: "#fff8e1", color: "#f9a825" },
};

/* ================= MAIN COMPONENT ================= */
export default function AttributeTableReport({ data = [] }) {
  const firstRow = data?.[0] || {};

  /* ================= SENTIMENT COLUMNS (FIXED) ================= */
  const sentimentColumns = useMemo(() => {
    if (!Array.isArray(firstRow.sentiments)) return [];

    return firstRow.sentiments.flatMap((s) => {
      const key = s.name?.toLowerCase();
      const style = SENTIMENT_STYLE[key] || {
        bg: "#f5f5f5",
        color: "#424242",
      };

      return [
        {
          id: `sent-${s.id}-count`,
          header: `${s.name} Count`,
          Header: () => <HeaderWithTooltip title={`${s.name}`} />,
          accessorFn: (row) =>
            row.sentiments?.find((x) => x.id === s.id)?.count ?? 0,
          //size: 120,
          muiTableHeadCellProps: {
            sx: {
              backgroundColor: style.bg,
              color: style.color,
              fontWeight: 800,
              textAlign: "center",
            },
          },
          muiTableBodyCellProps: {
            sx: {
              backgroundColor: style.bg,
              color: style.color,
              fontWeight: 600,
              textAlign: "center",
            },
          },
        },
        {
          id: `sent-${s.id}-pct`,
          header: `${s.name} %`,
          Header: () => <HeaderWithTooltip title={`%`} />,
          accessorFn: (row) =>
            row.sentiments?.find((x) => x.id === s.id)?.percentage ?? 0,
          Cell: ({ cell }) => `${cell.getValue()}%`,
         // size: 120,
          muiTableHeadCellProps: {
            sx: {
              backgroundColor: style.bg,
              color: style.color,
              fontWeight: 800,
              textAlign: "center",
              borderBottom: `2px solid ${style.color}`,
            },
          },
          muiTableBodyCellProps: {
            sx: {
              backgroundColor: style.bg,
              color: style.color,
              fontWeight: 700,
              textAlign: "center",
            },
          },
        },
      ];
    });
  }, [firstRow.sentiments]);

  /* ================= KEYWORD COLUMNS ================= */
  const keywordColumns = useMemo(
    () =>
      (firstRow.keywords || []).map((k) => ({
        id: `kw-${k.id}`,
        header: k.name,
        Header: () => <HeaderWithTooltip title={k.name} />,
        accessorFn: (row) =>
          row.keywords?.find((x) => x.id === k.id)?.count ?? 0,
       // size: 90,
        muiTableBodyCellProps: {
          sx: {
            textAlign: "center",
            backgroundColor: "#f3f7ff",
            fontWeight: 600,
          },
        },
        muiTableHeadCellProps: {
          sx: {
            backgroundColor: "#eef2ff",
            fontWeight: 800,
          },
        },
      })),
    [firstRow.keywords]
  );

  /* ================= TAG COLUMNS ================= */
  const tagColumns = useMemo(
    () =>
      (firstRow.tags || []).map((t) => ({
        id: `tag-${t.id}`,
        header: t.name,
        Header: () => <HeaderWithTooltip title={t.name} />,
        accessorFn: (row) =>
          row.tags?.find((x) => x.id === t.id)?.count ?? 0,
       // size: 90,
        muiTableBodyCellProps: {
          sx: {
            textAlign: "center",
            backgroundColor: "#fff8e1",
            fontWeight: 600,
          },
        },
        muiTableHeadCellProps: {
          sx: {
            backgroundColor: "#fff8e1",
            fontWeight: 800,
          },
        },
      })),
    [firstRow.tags]
  );

  /* ================= FINAL COLUMNS ================= */
  const columns = useMemo(
    () => [
      {
        header: "Attribute Info",
        columns: [
          {
            id: "av",
            accessorKey: "av",
            header: "Attribute Value",
            Header: () => <HeaderWithTooltip title="Attribute Value" />,
            size: 220,
            muiTableBodyCellProps: {
              sx: {
                fontWeight: 700,
                backgroundColor: "#fafafa",
              },
            },
          },
          {
            id:"count",
            accessorKey: "count",
            header: "Total Responses",
            Header: () => <HeaderWithTooltip title="Total Responses" />,
            size: 140,
            muiTableBodyCellProps: {
              sx: {
                textAlign: "center",
                fontWeight: 700,
              },
            },
          },
        ],
      },
      { header: "Sentiments", columns: sentimentColumns },
      { header: "Keywords", columns: keywordColumns },
      { header: "Tags", columns: tagColumns },
    ],
    [sentimentColumns, keywordColumns, tagColumns]
  );

  /* ================= RENDER ================= */
  return (
    <Box sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
      
      <MaterialReactTable
  columns={columns}
  data={data}
  layoutMode="grid"

  enableSorting
  enablePagination
  enableStickyHeader
  enablePinning

  enableColumnActions={false}
  enableFilters={false}
  enableDensityToggle={false}
  enableFullScreenToggle={false}
  enableHiding={false}

  /* ================= TABLE PAPER ================= */
  muiTablePaperProps={{
    sx: {
      border: "1px solid #cfd8dc",
      borderRadius: "6px",
    },
  }}
  muiTableBodyProps={{
    sx: {
      "& tr": {
        borderBottom: "1px solid #e0e0e0",
      },
      "& td": {
        borderRight: "1px solid #e0e0e0",
        borderBottom: "1px solid #e0e0e0",
      },

      /* last column no extra right border */
      "& td:last-of-type": {
        borderRight: "none",
      },
    },
  }}

  /* ================= HEADER CELLS ================= */
  muiTableHeadCellProps={{
    align: "center",
    sx: {
      fontSize: "12px",
      fontWeight: 700,
      padding: "6px",
      borderRight: "1px solid #cfd8dc",
      borderBottom: "2px solid #b0bec5",
      backgroundColor: "#f9fafb",
      textAlign: "center",
    },
  }}

  /* ================= BODY ROWS (HORIZONTAL BORDERS) ================= */
  muiTableBodyRowProps={{
    sx: {
     fontSize: "10px",
      fontWeight: 600,
      textAlign: "center",
      verticalAlign: "middle",
    },
  }}

  /* ================= BODY CELLS (VERTICAL BORDERS) ================= */
  muiTableBodyCellProps={({ cell }) => ({
    align: "center",
    sx: {
      fontSize: "10px",
      fontWeight: 600,
      textAlign: "center",
      verticalAlign: "middle",

    },
  })}

  renderTopToolbarCustomActions={() => (
    <Box sx={{ display: "flex", justifyContent: "flex-end", p: 1 }}>
      <Button
        variant="outlined"
        color="success"
        startIcon={<FileDownloadIcon />}
        sx={{ height: 30, fontSize: "12px", fontWeight: 600 }}
      >
        Export
      </Button>
    </Box>
  )}

  initialState={{
    columnPinning: { left: ["av", "count"] },
    sorting: [
      {
        id: "count", // accessorKey of "Total Responses"
        desc: true,  // highest value first
      },
    ],
  }}
/>



    </Box>
  );
}
