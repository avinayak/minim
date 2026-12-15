import version from "../version.json";
import logo16 from "../logos/logo.svg";
import kofi2 from "../logos/kofi2.png";

export function About() {
  return (
    <div
      className="about-page"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: "24px 16px",
        textAlign: "center",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      <h2 style={{ margin: 0, fontSize: "1.4rem" }}>milim_gui v0.23</h2>
      <p style={{ margin: 0, opacity: 0.7, fontSize: "0.9rem" }}>
        основано на Minim
      </p>

      <hr
        style={{
          width: "60%",
          border: "none",
          borderTop: "1px solid rgba(255, 255, 255, 0.15)",
          margin: "8px 0",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          fontSize: "0.8rem",
          opacity: 0.8,
        }}
      >
        <span>v{version.version}</span>
        <span>
          Designed by{" "}
          <a
            href="https://twitter.com/atulvinayak"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            @atulvinayak
          </a>
        </span>
        <span>
          Weather Data by{" "}
          <a
            href="https://openweathermap.org/"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            OpenWeather
          </a>
        </span>
      </div>
    </div>
  );
}
