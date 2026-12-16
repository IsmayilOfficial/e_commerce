import React, { useMemo, useState } from 'react';
import { Typography } from '@material-ui/core';
import { useTheme } from '@material-ui/core/styles';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { buildCatalogTrendData } from '../../lib/priceHistory';
import useStyles from './priceChartStyles';

const VIEW_MODES = [
  { id: 'compare', label: 'Current vs. Retail' },
  { id: 'discount', label: 'Discount %' },
];

const CatalogTooltip = ({ active, payload, classes }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div className={classes.tooltipBox}>
      <div className={classes.tooltipTitle}>
        {item.fullName} · {item.category}
      </div>
      <div className={classes.tooltipRow}>
        <span>Current price</span>
        <span className={classes.tooltipStrong}>${item.currentPrice.toFixed(2)}</span>
      </div>
      <div className={classes.tooltipRow}>
        <span>Original retail</span>
        <span>${item.retailPrice.toFixed(2)}</span>
      </div>
      <div className={classes.tooltipRow}>
        <span>Discount</span>
        <span className={classes.tooltipAccent}>
          {item.discountPercent}% off (-${item.savings.toFixed(2)})
        </span>
      </div>
    </div>
  );
};

const CatalogTrendsPanel = ({ products = [], onSelectProduct }) => {
  const classes = useStyles();
  const theme = useTheme();
  const [viewMode, setViewMode] = useState('compare');

  const chartData = useMemo(() => buildCatalogTrendData(products), [products]);

  const summary = useMemo(() => {
    if (!chartData.length) return { avgDiscount: 0, maxSavings: 0 };
    const avgDiscount = Math.round(
      chartData.reduce((sum, item) => sum + item.discountPercent, 0) / chartData.length
    );
    const maxSavings = Math.max(...chartData.map((item) => item.savings));
    return { avgDiscount, maxSavings };
  }, [chartData]);

  if (!chartData.length) return null;

  const accentColor = theme.palette.secondary.main;
  const retailBarColor = theme.custom.colors.borderStrong;
  const mutedColor = theme.custom.colors.inkMuted;
  const gridColor = theme.custom.colors.hairline;

  const handleBarClick = (entry) => {
    if (entry && entry.product && onSelectProduct) {
      onSelectProduct(entry.product);
    }
  };

  return (
    <section
      className={classes.catalogPanel}
      aria-label="Catalog price and discount trends"
    >
      <div className={classes.headerRow}>
        <div>
          <Typography className={classes.heading} component="h2">
            Catalog Price &amp; Discount Trends
          </Typography>
          <div className={classes.statsLine}>
            <span>
              {chartData.length} {chartData.length === 1 ? 'item' : 'items'} compared
            </span>
            <span aria-hidden="true" className={classes.statDot}>·</span>
            <span className={classes.statHighlight}>
              Avg discount {summary.avgDiscount}%
            </span>
            <span aria-hidden="true" className={classes.statDot}>·</span>
            <span>Top savings ${summary.maxSavings.toFixed(2)}</span>
          </div>
        </div>

        <div className={classes.segmentedGroup} role="group" aria-label="Catalog chart view">
          {VIEW_MODES.map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                aria-pressed={active}
                className={`${classes.segmentBtn} ${active ? classes.segmentBtnActive : ''}`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={classes.catalogChartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'compare' ? (
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="shortName"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={{ fill: mutedColor, fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={52}
                tick={{ fill: mutedColor, fontSize: 12 }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip
                cursor={{ fill: theme.custom.colors.subtle, opacity: 0.5 }}
                content={<CatalogTooltip classes={classes} />}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              />
              <Bar
                name="Original Retail"
                dataKey="retailPrice"
                fill={retailBarColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
                cursor="pointer"
                onClick={handleBarClick}
              />
              <Bar
                name="Current Price"
                dataKey="currentPrice"
                fill={accentColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
                cursor="pointer"
                onClick={handleBarClick}
              />
            </BarChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="shortName"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={{ fill: mutedColor, fontSize: 12 }}
                dy={6}
              />
              <YAxis
                domain={[0, 30]}
                axisLine={false}
                tickLine={false}
                width={44}
                tick={{ fill: mutedColor, fontSize: 12 }}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip
                cursor={{ fill: theme.custom.colors.subtle, opacity: 0.5 }}
                content={<CatalogTooltip classes={classes} />}
              />
              <Bar
                name="Discount vs. Retail"
                dataKey="discountPercent"
                fill={accentColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={38}
                cursor="pointer"
                onClick={handleBarClick}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className={classes.chartFootnote}>
        Click any bar to inspect that item’s 3M–12M price history and full specifications.
      </div>
    </section>
  );
};

export default CatalogTrendsPanel;
