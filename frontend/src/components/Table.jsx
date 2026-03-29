import React from 'react';

export default function Table({ columns, rows, renderers = {} }) {
  return (
    <table className="table">
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col}>{col}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={idx}>
            {columns.map((col) => {
              const value = row[col];
              const render = renderers[col];
              return <td key={col}>{render ? render(value, row) : value}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
