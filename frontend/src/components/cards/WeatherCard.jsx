import { useMemo, useState } from "react";
import StatusBadge from "./StatusBadge";

export default function WeatherCard({ weather, variant = "compact" }) {
  const current = weather?.current;
  const status = weather?.error ? "WARNING" : current ? "ONLINE" : "UNKNOWN";
  const isLarge = variant === "large";
  const isMedium = variant === "medium";

  return (
    <section className={`panel weather-card ${isLarge ? "weather-card-large" : ""} ${isMedium ? "weather-card-medium" : ""}`}>
      <div className="panel-head">
        <span>{isLarge || isMedium ? "今日天气" : "天气"}</span>
        <StatusBadge status={status} />
      </div>
      {isLarge ? (
        <LargeWeather weather={weather} current={current} />
      ) : isMedium ? (
        <MediumWeather weather={weather} current={current} />
      ) : (
        <CompactWeather weather={weather} current={current} />
      )}
    </section>
  );
}

function CompactWeather({ weather, current }) {
  return (
    <>
      <div className="weather-grid">
        <div>
          <span className="label">LOCATION</span>
          <strong>{weather?.location?.name || "Suzhou"} / {weather?.location?.country || "CN"}</strong>
        </div>
        <div>
          <span className="label">TEMP</span>
          <strong>{current?.temperature ?? "--"}°C</strong>
        </div>
        <div>
          <span className="label">WEATHER</span>
          <strong>{current?.weather || "UNKNOWN"}</strong>
        </div>
        <div>
          <span className="label">HUMIDITY</span>
          <strong>{current?.humidity ?? "--"}%</strong>
        </div>
        <div>
          <span className="label">WIND</span>
          <strong>{current?.wind_speed ?? "--"} KM/H</strong>
        </div>
      </div>
      <p className="muted mono">UPDATED {formatTime(weather?.updated_at)}</p>
    </>
  );
}

function MediumWeather({ weather, current }) {
  return (
    <div className="weather-medium-body">
      <div className="weather-medium-main">
        <div>
          <span className="label">LOCATION</span>
          <h3>{weather?.location?.name || "Suzhou"} / {weather?.location?.country || "CN"}</h3>
          <p className="muted">更新于 {formatTime(weather?.updated_at)}</p>
        </div>
        <div className="weather-medium-temp">
          <strong>{value(current?.temperature)}</strong>
          <span>°C</span>
          <p>{current?.weather || "未知天气"}</p>
        </div>
      </div>
      <div className="weather-medium-grid">
        <WeatherDetail label="体感" value={current?.apparent_temperature} unit="°C" />
        <WeatherDetail label="湿度" value={current?.humidity} unit="%" />
        <WeatherDetail label="降水概率" value={current?.precipitation_probability} unit="%" />
        <WeatherDetail label="风速" value={current?.wind_speed} unit=" km/h" />
      </div>
    </div>
  );
}

function LargeWeather({ weather, current }) {
  const daily = weather?.daily_7 || [];
  const today = daily[0] || {};
  const hourly = weather?.hourly_24 || [];

  return (
    <div className="weather-large-body">
      <div className="weather-hero">
        <div>
          <span className="label">LOCATION</span>
          <h3>{weather?.location?.name || "Suzhou"} / {weather?.location?.country || "CN"}</h3>
          <p className="muted">更新于 {formatTime(weather?.updated_at)}</p>
        </div>
        <div className="weather-temp">
          <strong>{value(current?.temperature)}</strong>
          <span>°C</span>
          <p>{current?.weather || "未知天气"}</p>
        </div>
      </div>

      <div className="weather-detail-grid">
        <WeatherDetail label="体感温度" value={current?.apparent_temperature} unit="°C" />
        <WeatherDetail label="湿度" value={current?.humidity} unit="%" />
        <WeatherDetail label="降水概率" value={current?.precipitation_probability} unit="%" />
        <WeatherDetail label="降水量" value={current?.precipitation} unit=" mm" />
        <WeatherDetail label="气压" value={current?.surface_pressure} unit=" hPa" />
        <WeatherDetail label="云量" value={current?.cloud_cover} unit="%" />
        <WeatherDetail label="能见度" value={current?.visibility_km} unit=" km" />
        <WeatherDetail label="紫外线" value={current?.uv_index} unit="" />
        <WeatherDetail label="风速" value={current?.wind_speed} unit=" km/h" />
        <WeatherDetail label="风向" value={current?.wind_direction} unit="°" />
        <WeatherDetail label="日出" value={formatClock(today.sunrise)} unit="" />
        <WeatherDetail label="日落" value={formatClock(today.sunset)} unit="" />
      </div>

      <section className="weather-subpanel">
        <div className="weather-subhead">
          <strong>未来 24 小时</strong>
          <span className="muted">温度 / 体感 / 降水概率 / 降水量</span>
        </div>
        <HourlyWeatherChart hourly={hourly} />
      </section>

      <section className="weather-subpanel">
        <div className="weather-subhead">
          <strong>未来 7 天</strong>
          <span className="muted">最高 / 最低 / 降水 / UV</span>
        </div>
        <div className="daily-forecast">
          {daily.map((day) => (
            <div key={day.date} className="daily-row">
              <span>{formatDay(day.date)}</span>
              <strong>{day.weather}</strong>
              <span>{value(day.temperature_min)}° / {value(day.temperature_max)}°</span>
              <span>雨 {value(day.precipitation_probability_max)}%</span>
              <span>UV {value(day.uv_index_max)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function WeatherDetail({ label, value: detailValue, unit }) {
  return (
    <div className="weather-detail">
      <span>{label}</span>
      <strong>{value(detailValue)}{unit}</strong>
    </div>
  );
}

function HourlyWeatherChart({ hourly }) {
  const rows = hourly.slice(0, 24);
  const [activeIndex, setActiveIndex] = useState(0);
  const active = rows[activeIndex] || rows[0];

  const chart = useMemo(() => buildHourlyChart(rows), [rows]);
  if (!rows.length) {
    return <p className="muted">等待 24 小时天气数据</p>;
  }

  return (
    <div className="hourly-weather">
      <div className="hourly-legend">
        <span><i className="legend-temp" />温度</span>
        <span><i className="legend-feels" />体感</span>
        <span><i className="legend-rain" />降水概率 / 雨量</span>
      </div>

      <div className="hourly-combo" role="img" aria-label="未来 24 小时天气趋势">
        <svg viewBox="0 0 720 220" preserveAspectRatio="none">
          <g className="hourly-grid-lines">
            {[0, 1, 2, 3].map((tick) => (
              <line key={tick} x1="28" x2="708" y1={28 + tick * 38} y2={28 + tick * 38} />
            ))}
          </g>
          <polyline className="hourly-line-temp" points={chart.tempPoints} />
          <polyline className="hourly-line-feels" points={chart.feelsPoints} />
          {chart.points.map((point, index) => (
            <g key={rows[index].time}>
              <rect
                className="hourly-rain-bar"
                x={point.x - chart.barWidth / 2}
                y={chart.rainBase - point.rainHeight}
                width={chart.barWidth}
                height={point.rainHeight}
                opacity={point.rainOpacity}
                rx="3"
              />
              <circle className="hourly-dot-temp" cx={point.x} cy={point.tempY} r={activeIndex === index ? 4.5 : 3} />
              <circle className="hourly-dot-feels" cx={point.x} cy={point.feelsY} r={activeIndex === index ? 4 : 2.6} />
              <rect
                className="hourly-hit"
                x={point.x - chart.hitWidth / 2}
                y="0"
                width={chart.hitWidth}
                height="220"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
              />
            </g>
          ))}
        </svg>
        <div className="hourly-axis">
          {rows.map((item, index) => (
            <button key={item.time} className={activeIndex === index ? "active" : ""} onClick={() => setActiveIndex(index)}>
              {index % 3 === 0 ? formatHour(item.time) : ""}
            </button>
          ))}
        </div>
      </div>

      <div className="hourly-detail-card">
        <strong>{formatHour(active?.time)}</strong>
        <span>温度 {value(active?.temperature)}°C</span>
        <span>体感 {value(active?.apparent_temperature)}°C</span>
        <span>降水概率 {value(active?.precipitation_probability)}%</span>
        <span>降水量 {value(active?.precipitation)} mm</span>
      </div>
    </div>
  );
}

function buildHourlyChart(rows) {
  const width = 720;
  const left = 28;
  const right = 12;
  const top = 18;
  const tempHeight = 142;
  const rainBase = 204;
  const rainMaxHeight = 42;
  const xRange = width - left - right;
  const temps = rows
    .flatMap((item) => [Number(item.temperature), Number(item.apparent_temperature)])
    .filter(Number.isFinite);
  const min = temps.length ? Math.min(...temps) - 1 : 0;
  const max = temps.length ? Math.max(...temps) + 1 : 1;
  const range = Math.max(1, max - min);
  const maxRainAmount = Math.max(0.1, ...rows.map((item) => Number(item.precipitation) || 0));
  const step = rows.length > 1 ? xRange / (rows.length - 1) : xRange;

  const points = rows.map((item, index) => {
    const x = left + index * step;
    const temp = Number(item.temperature);
    const feels = Number(item.apparent_temperature);
    const rainProbability = Number(item.precipitation_probability) || 0;
    const rainAmount = Number(item.precipitation) || 0;
    const tempY = top + (1 - ((Number.isFinite(temp) ? temp : min) - min) / range) * tempHeight;
    const feelsY = top + (1 - ((Number.isFinite(feels) ? feels : min) - min) / range) * tempHeight;
    return {
      x,
      tempY,
      feelsY,
      rainHeight: 4 + (Math.max(0, Math.min(100, rainProbability)) / 100) * rainMaxHeight,
      rainOpacity: 0.25 + Math.min(0.65, rainAmount / maxRainAmount * 0.65),
    };
  });

  return {
    points,
    rainBase,
    barWidth: Math.max(8, Math.min(18, step * 0.42)),
    hitWidth: Math.max(18, step),
    tempPoints: points.map((point) => `${point.x.toFixed(1)},${point.tempY.toFixed(1)}`).join(" "),
    feelsPoints: points.map((point) => `${point.x.toFixed(1)},${point.feelsY.toFixed(1)}`).join(" "),
  };
}

function formatTime(value) {
  if (!value) return "--";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

function formatClock(value) {
  if (!value) return "--";
  return new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatHour(value) {
  if (!value) return "--";
  return new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", hour12: false });
}

function formatDay(value) {
  if (!value) return "--";
  return new Date(value).toLocaleDateString("zh-CN", { weekday: "short", month: "numeric", day: "numeric" });
}

function value(input) {
  if (input === null || input === undefined || input === "") return "--";
  if (typeof input === "number") return Number.isInteger(input) ? input : input.toFixed(1);
  return input;
}
