import React, { useMemo, useState } from 'react';
import { Typography } from '@material-ui/core';
import { useTheme } from '@material-ui/core/styles';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

import { getProductPriceHistory } from '../../lib/priceHistory';
import useStyles from './priceChartStyles';

const TIMEFRAMES = [
  { id: 3, label: '3M' },
  { id: 6, label: '6M' },
  { id: 12, label: '12M' },
];

const METRICS = [
  { id: 'price', label: 'Price ($)' },
  { id: 'discount', label: 'Discount (%)' },
];

const PriceTooltip = ({ active, payload, classes }) => {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;

  return (
    <div className={classes.tooltipBox}>
      <div className={classes.tooltipTitle}>{point.fullMonth}</div>
      <div className={classes.tooltipRow}>
        <span>Price</span>
        <span className={classes.tooltipStrong}>${point.price.toFixed(2)}</span>
      </div>
      <div className={classes.tooltipRow}>
        <span>Retail MSRP</span>
        <span>${point.retailPrice.toFixed(2)}</span>
      </div>
      <div className={classes.tooltipRow}>
        <span>Discount</span>
        <span className={classes.tooltipAccent}>
          {point.discountPct > 0 ? `${point.discountPct}% off (-$${point.savings.toFixed(2)})` : 'Full price'}
        </span>
      </div>
    </div>
  );
};

const ProductPriceChart = ({ product }) => {
  const classes = useStyles();
  const theme = useTheme();
  const [months, setMonths] = useState(6);
  const [metric, setMetric] = useState('price');

  const historyData = useMemo(
    () => getProductPriceHistory(product, months),
    [product, months]
  );

  if (!product || !historyData.points.length) {
    return null;
  }

  const accentColor = theme.palette.secondary.main;
  const mutedColor = theme.custom.colors.inkMuted;
  const gridColor = theme.custom.colors.hairline;
  const retailLineColor = theme.custom.colors.borderHover;
  const gradientId = `priceArea_${product.id || 'item'}`;

  const prices = historyData.points.map((p) => p.price);
  const minVal = Math.min(...prices);
  const maxVal = Math.max(historyData.retailPrice, ...prices);
  const yMin = Math.max(0, Math.floor((minVal * 0.9) / 5) * 5);
  const yMax = Math.ceil((maxVal * 1.06) / 5) * 5;

  return (
    <section className={classes.section} aria-label="Price history and discount trend">
      <div className={classes.headerRow}>
        <div>
          <Typography className={classes.heading} component="h3">
            Price History &amp; Discount Trend
          </Typography>
          <div className={classes.statsLine}>
            <span>Current ${historyData.currentPrice.toFixed(2)}</span>
            <span aria-hidden="true" className={classes.statDot}>·</span>
            <span>Retail ${historyData.retailPrice.toFixed(2)}</span>
            {historyData.discountPercent > 0 && (
              <>
                <span aria-hidden="true" className={classes.statDot}>·</span>
                <span className={classes.statHighlight}>
                  {historyData.discountPercent}% below retail
                </span>
              </>
            )}
            <span aria-hidden="true" className={classes.statDot}>·</span>
            <span>
              {months}M Low ${historyData.periodLow.toFixed(2)}
            </span>
          </div>
        </div>

        <div className={classes.controlsGroup}>
          <div className={classes.segmentedGroup} role="group" aria-label="Chart metric">
            {METRICS.map((item) => {
              const active = metric === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMetric(item.id)}
                  aria-pressed={active}
                  className={`${classes.segmentBtn} ${active ? classes.segmentBtnActive : ''}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className={classes.segmentedGroup} role="group" aria-label="Price history timeframe">
            {TIMEFRAMES.map((item) => {
              const active = months === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMonths(item.id)}
                  aria-pressed={active}
                  className={`${classes.segmentBtn} ${active ? classes.segmentBtnActive : ''}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={classes.chartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          {metric === 'price' ? (
            <AreaChart
              data={historyData.points}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.24} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: mutedColor, fontSize: 12 }}
                dy={6}
              />
              <YAxis
                domain={[yMin, yMax]}
                axisLine={false}
                tickLine={false}
                width={52}
                tick={{ fill: mutedColor, fontSize: 12 }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip content={<PriceTooltip classes={classes} />} />
              <ReferenceLine
                y={historyData.retailPrice}
                stroke={retailLineColor}
                strokeDasharray="4 4"
                label={{
                  value: `Retail $${historyData.retailPrice.toFixed(0)}`,
                  position: 'insideTopRight',
                  fill: mutedColor,
                  fontSize: 11,
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={accentColor}
                strokeWidth={2.25}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 5, strokeWidth: 2, stroke: theme.custom.colors.surface }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={historyData.points}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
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
              <Tooltip content={<PriceTooltip classes={classes} />} />
              <Bar
                dataKey="discountPct"
                fill={accentColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default ProductPriceChart;
