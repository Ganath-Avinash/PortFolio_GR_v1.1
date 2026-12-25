/*
  From Uiverse.io by andrew-manzyk - https://uiverse.io/andrew-manzyk/unlucky-mouse-21
  MIT License, Copyright (c) andrew-manzyk (Andrew Manzyk)
*/
import "./Loader.css";

// The one loading indicator for the whole site: page refresh, route loading and the terminal to GUI hand-off.
export default function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="uv-loader-wrap" role="status">
      <span className="sr-only">{label}</span>
      <div className="uv-loader" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <div className="text" key={i}><span>Loading</span></div>
        ))}
        <div className="line" />
      </div>
    </div>
  );
}
