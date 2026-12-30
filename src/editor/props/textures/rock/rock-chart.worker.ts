/// <reference lib="webworker" />
import { ChartRequest, RockCharts } from './rock-chart';

addEventListener('message', ({ data }: MessageEvent<ChartRequest>) => {
  const chart = RockCharts.draw(data);
  postMessage(chart, [chart.albedo.buffer, chart.relief.buffer]);
});
