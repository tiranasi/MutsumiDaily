import StatusBadge from "./StatusBadge";

export default function WeatherCard({ weather, variant = "compact" }) {
  const current = weather?.current;
  const status = weather?.error ? "WARNING" : current ? "ONLINE" : "UNKNOWN";
  const isLarge = variant === "large";

  return (
    <section className={`panel weather-card ${isLarge ? "weather-card-large" : ""}`}>
      <div className="panel-head">
        <span>{isLarge ? "今日天气" : "天气"}</span>
        <StatusBadge status={status} />
      </div>
      {isLarge ? (
        <LargeWeather weather={weather} current={current} />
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
          <strong>未来 24 小时温度</strong>
          <span className="muted">温度 / 体感 / 降水概率</span>
        </div>
        <HourlyTempChart hourly={hourly} />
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

function HourlyTempChart({ hourly }) {
  const temps = hourly.map((item) => Number(item.temperature)).filter(Number.isFinite);
  const min = temps.length ? Math.min(...temps) : 0;
  const max = temps.length ? Math.max(...temps) : 1;
  const range = Math.max(1, max - min);

  return (
    <div className="hourly-chart">
      {hourly.slice(0, 24).map((item) => {
        const temp = Number(item.temperature);
        const height = Number.isFinite(temp) ? 24 + ((temp - min) / range) * 72 : 24;
        return (
          <div key={item.time} className="hourly-bar">
            <span className="hourly-rain">{value(item.precipitation_probability)}%</span>
            <div style={{ height: `${height}px` }} title={`${formatHour(item.time)} ${value(item.temperature)}°C`} />
            <strong>{value(item.temperature)}°</strong>
            <small>{formatHour(item.time)}</small>
          </div>
        );
      })}
    </div>
  );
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
