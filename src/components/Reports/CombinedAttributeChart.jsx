import React, { useMemo } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

export default function CombinedAttributeChart({ attributeReport = [] }) {
  // x-axis categories
  const categories = useMemo(
    () => attributeReport.map((row) => row.av),
    [attributeReport]
  );

  // Generate series data
  const sentimentSeries = useMemo(() => {
    const positives = [];
    const negatives = [];
    const neutrals = [];

    attributeReport.forEach((row) => {
      const sentimentMap = { positive: 0, negative: 0, neutral: 0 };
      row.sentiments?.forEach((s) => {
        const key = s.name?.toLowerCase();
        if (key in sentimentMap) sentimentMap[key] = s.count;
      });
      positives.push(sentimentMap.positive);
      negatives.push(sentimentMap.negative);
      neutrals.push(sentimentMap.neutral);
    });

    return [
      { name: "Positive", data: positives, color: "#2e7d32" },
      { name: "Negative", data: negatives, color: "#c62828" },
      { name: "Neutral", data: neutrals, color: "#f9a825" },
    ];
  }, [attributeReport]);

  const keywordSeries = useMemo(() => {
    if (!attributeReport.length) return [];
    // take first row keywords as columns
    const keywordNames = attributeReport[0].keywords?.map((k) => k.name) || [];
    return keywordNames.map((name) => ({
      name: `KW: ${name}`,
      data: attributeReport.map(
        (row) => row.keywords?.find((k) => k.name === name)?.count || 0
      ),
      dashStyle: "ShortDash",
    }));
  }, [attributeReport]);

  const tagSeries = useMemo(() => {
    if (!attributeReport.length) return [];
    const tagNames = attributeReport[0].tags?.map((t) => t.name) || [];
    return tagNames.map((name) => ({
      name: `Tag: ${name}`,
      data: attributeReport.map((row) => row.tags?.find((t) => t.name === name)?.count || 0),
      dashStyle: "ShortDot",
    }));
  }, [attributeReport]);

  // Combine all series
  const allSeries = [...sentimentSeries, ...keywordSeries, ...tagSeries];

  const chartOptions = useMemo(
    () => ({
      chart: { type: "line", height: 800 },
      title: { text: "Attribute Analysis" },
      xAxis: {
        categories,
        title: { text: "Attribute Value" },
      },
      yAxis: {
        title: { text: "Count" },
        allowDecimals: false,
      },
      tooltip: { shared: true },
      legend: { enabled: false,layout: "horizontal", align: "center", verticalAlign: "bottom" },
      series: allSeries,
      credits: { enabled: false },
      plotOptions: {
        line: { dataLabels: { enabled: true }, enableMouseTracking: true },
      },
    }),
    [categories, allSeries]
  );

  return <HighchartsReact highcharts={Highcharts} options={chartOptions} />;
}
