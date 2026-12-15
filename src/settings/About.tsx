import version from "../version.json";
import logo16 from "../logos/logo.svg";
import kofi2 from "../logos/kofi2.png";

export function About() {
  return (
    <div className="about-page">
      <br />
      {/*<h1>Minim</h1>*/}
      {/*<img src={logo16} />*/}
      <h2>основано на Minim</h2>
      <h2>milim_gui v0.23</h2>
      <br />
      <br />v{version.version}
      <br />
      <br />
      Designed by <a href="https://twitter.com/atulvinayak">@atulvinayak</a>
      <br />
      <br />
      Weather Data by <a href="https://openweathermap.org/">OpenWeather</a>
      <br />
      <br />
      <br />
      <br /> <br />
      <div className="white">
      </div>
    </div>
  );
}
