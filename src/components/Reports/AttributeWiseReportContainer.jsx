import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import Select, { components } from "react-select";
import AttributeTableReport from "./AttributeTableReport";
import { useAxiosGetCall } from "../../APICallRequest";

/* ================= CONSTANTS ================= */
const SENTIMENT_MASTER = [
  { id: 2, name: "Positive" },
  { id: 3, name: "Neutral" },
  { id: 4, name: "Negative" },
];

/* ================= CHECKBOX OPTION ================= */
const Option = (props) => (
  <components.Option {...props}>
    <input
      type="checkbox"
      checked={props.isSelected}
      readOnly
      style={{ marginRight: 8 }}
    />
    {props.label}
  </components.Option>
);

/* ================= "X SELECTED" DISPLAY ================= */
const MultiValue = (props) => {
  const { index, getValue } = props;
  const count = getValue().length;

  if (index === 0 && count > 3) {
    return (
      <components.MultiValue {...props}>
        {`${count} selected`}
      </components.MultiValue>
    );
  }
  if (index > 2) return null;
  return <components.MultiValue {...props} />;
};

/* ================= UTILS ================= */
const normalizeIds = (ids = [], options = []) =>
  ids.filter((id) => options.some((o) => o.value === id));

/* ===================================================== */

export default function AttributeWiseReportContainer({
  campaignId,
  attributeId,
  tagsIds = [],
  sentimentIds = [],
  keywordIds = [],
}) {
  const { getAxiosPostCall } = useAxiosGetCall();

  /* ================= OPTIONS ================= */
  const sentimentOptions = useMemo(
    () => SENTIMENT_MASTER.map((s) => ({ value: s.id, label: s.name })),
    []
  );

  const [tagOptions, setTagOptions] = useState([]);
  const [keywordOptions, setKeywordOptions] = useState([]);

  /* ================= FILTER STATES ================= */
  const [filters, setFilters] = useState({
    sentimentIds: [],
    tagIds: [],
    keywordIds: [],
  });

  const [draftFilters, setDraftFilters] = useState({
    sentimentIds: [],
    tagIds: [],
    keywordIds: [],
  });

  /* ================= DATA ================= */
  const [attributeReport, setAttributeReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  /* ================= LOAD TAGS / KEYWORDS ================= */
  useEffect(() => {
    if (!campaignId) return;

    getAxiosPostCall("/Report/getTagWiseMobileResponseOfACampaign", {
      campaignId,
    }).then((tags) =>
      setTagOptions(tags?.map((t) => ({ value: t.id, label: t.name })) || [])
    );

    getAxiosPostCall("/Report/getKeywordsCountForACampaign", {
      campaignId,
    }).then((keywords) =>
      setKeywordOptions(
        keywords?.map((k) => ({ value: k.id, label: k.name })) || []
      )
    );
  }, [campaignId]);

  /* ================= INIT FILTERS FROM PROPS ================= */
  useEffect(() => {
    if (!campaignId || !attributeId) return;
    if (!tagOptions.length || !keywordOptions.length) return;

    const initFilters = {
      sentimentIds: sentimentIds?.length
        ? normalizeIds(sentimentIds, sentimentOptions)
        : sentimentOptions.map((s) => s.value),
      tagIds: normalizeIds(tagsIds, tagOptions),
      keywordIds: normalizeIds(keywordIds, keywordOptions),
    };

    setFilters(initFilters);
    setDraftFilters(initFilters);
    loadReport(initFilters);
  }, [campaignId, attributeId, tagOptions, keywordOptions]);

  /* ================= SELECT VALUES ================= */
  const sentimentValue = useMemo(
    () =>
      sentimentOptions.filter((o) =>
        draftFilters.sentimentIds.includes(o.value)
      ),
    [draftFilters.sentimentIds, sentimentOptions]
  );

  const tagValue = useMemo(
    () => tagOptions.filter((o) => draftFilters.tagIds.includes(o.value)),
    [draftFilters.tagIds, tagOptions]
  );

  const keywordValue = useMemo(
    () =>
      keywordOptions.filter((o) =>
        draftFilters.keywordIds.includes(o.value)
      ),
    [draftFilters.keywordIds, keywordOptions]
  );

  /* ================= HANDLE CHANGE (NO API HERE) ================= */
  const onChange = useCallback((key, selected) => {
    const ids = selected ? selected.map((o) => o.value) : [];
    setDraftFilters((prev) => ({ ...prev, [key]: ids }));
  }, []);

  /* ================= SUBMIT FILTERS ================= */
  const onSubmitFilters = () => {
    setFilters(draftFilters);
    loadReport(draftFilters);
  };

  /* ================= LOAD REPORT ================= */
  const loadReport = async (payload) => {
    setLoading(true);
    setStatus("Loading attribute wise report...");
    setAttributeReport([]);

    try {
      const res = await getAxiosPostCall(
        "/Report/getAttributesWiseReport",
        {
          campaignId,
          attributeId,
          sentimentList: payload.sentimentIds,
          tagList: payload.tagIds,
          keywordIds: payload.keywordIds,
        }
      );

      setAttributeReport(res || []);
      setStatus(res?.length ? "" : "No data available");
    } catch {
      setStatus("Failed to load attribute report");
    } finally {
      setLoading(false);
    }
  };

  /* ================= SELECT PROPS ================= */
  const selectProps = {
    isMulti: true,
    closeMenuOnSelect: false,
    hideSelectedOptions: false,
    components: { Option, MultiValue },
    menuPortalTarget: document.body,
    styles: {
      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    },
  };

  /* ================= UI ================= */
  return (
    <div style={{ padding: 10 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <Select
          {...selectProps}
          options={sentimentOptions}
          value={sentimentValue}
          onChange={(s) => onChange("sentimentIds", s)}
          placeholder="Select Sentiments"
        />

        <Select
          {...selectProps}
          options={tagOptions}
          value={tagValue}
          onChange={(s) => onChange("tagIds", s)}
          placeholder="Select Tags"
        />

        <Select
          {...selectProps}
          options={keywordOptions}
          value={keywordValue}
          onChange={(s) => onChange("keywordIds", s)}
          placeholder="Select Keywords"
        />

        <button
          onClick={onSubmitFilters}
          style={{
            height: 38,
            padding: "0 16px",
            background: "#6c63ff",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Submit
        </button>
      </div>

      {loading && <div style={{ color: "#888" }}>Loading...</div>}
      {!loading && status && <div style={{ color: "#888" }}>{status}</div>}

      {attributeReport.length > 0 && (
        <AttributeTableReport data={attributeReport} />
      )}
    </div>
  );
}
