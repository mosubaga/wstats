import React from 'react';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useMemo } from 'react';
import { formatNumber } from '../utils/stats';

export function DataTable({ dataset }) {
  const columns = useMemo(() => [
    { accessorKey: 'id', header: '#', cell: (info) => info.getValue() },
    ...dataset.headers.map((header) => ({
      accessorKey: header,
      header,
      cell: (info) => {
        const value = info.getValue();
        return typeof value === 'number' ? formatNumber(value) : value;
      },
    })),
  ], [dataset.headers]);

  const table = useReactTable({
    data: dataset.records,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section id="table" className="panel table-panel">
      <div className="panel-header compact">
        <h3>TanStack Data Grid</h3>
        <p>CSV rows are normalized into a local table for inspection.</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

