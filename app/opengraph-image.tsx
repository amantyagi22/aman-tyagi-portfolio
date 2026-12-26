import { ImageResponse } from "next/og";

export const alt = "Aman Tyagi - AI & Backend Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* The name in squares, as on the home page: 5x7 letters, one string per row */
const A = ["01110", "10001", "10001", "11111", "10001", "10001", "10001"];
const M = ["10001", "11011", "10101", "10101", "10001", "10001", "10001"];
const N = ["10001", "11001", "10101", "10011", "10001", "10001", "10001"];
const T = ["11111", "00100", "00100", "00100", "00100", "00100", "00100"];
const Y = ["10001", "10001", "01010", "00100", "00100", "00100", "00100"];
const G = ["01110", "10001", "10000", "10111", "10001", "10001", "01110"];
const I = ["111", "010", "010", "010", "010", "010", "111"];
const DOT = 26;

const Word = ({ letters }: { letters: string[][] }) => (
  <div style={{ display: "flex", gap: DOT }}>
    {letters.map((rows, i) => (
      <div key={i} style={{ display: "flex", flexDirection: "column" }}>
        {rows.map((row, y) => (
          <div key={y} style={{ display: "flex" }}>
            {[...row].map((on, x) => (
              <div
                key={x}
                style={{
                  width: DOT - 3,
                  height: DOT - 3,
                  margin: 1.5,
                  background: on === "1" ? "#2b0710" : "transparent",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    ))}
  </div>
);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 56,
          background: "#b9d4ff",
          color: "#2b0710",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
          <Word letters={[A, M, A, N]} />
          <Word letters={[T, Y, A, G, I]} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
          <span>AI and backend engineer</span>
          <span>amantyagi.me</span>
        </div>
      </div>
    ),
    size,
  );
}
