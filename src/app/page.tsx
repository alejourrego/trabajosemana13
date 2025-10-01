"use client";

import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';

interface Proyecto {
  id: string;
  nombre: string;
  descripcion: string;
}

const API_URL = "https://68dc74197cd1948060aa5619.mockapi.io/api/proyectos/proyectos";

const Page = () => {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Proyecto>>({ nombre: "", descripcion: "" });
  const [editandoId, setEditandoId] = useState<string | null>(null);

  const fetchProyectos = async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await fetch(API_URL);
      const data = await resp.json();
      setProyectos(data);
    } catch (err: any) {
      setError(err.message || "Error");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchProyectos();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.descripcion) return;

    const resp = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (resp.ok) {
      fetchProyectos();
      setForm({ nombre: "", descripcion: "" });
    }
  };

  const iniciarEditar = (proyecto: Proyecto) => {
    setEditandoId(proyecto.id);
    setForm({ nombre: proyecto.nombre, descripcion: proyecto.descripcion });
  };

  const cancelarEditar = () => {
    setEditandoId(null);
    setForm({ nombre: "", descripcion: "" });
  };

  const handleEditar = async (e: FormEvent) => {
    e.preventDefault();
    if (!editandoId) return;

    const resp = await fetch(`${API_URL}/${editandoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (resp.ok) {
      fetchProyectos();
      cancelarEditar();
    }
  };

  const handleEliminar = async (id: string) => {
    if (!confirm("¿Seguro que quieres eliminar este proyecto?")) return;

    const resp = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (resp.ok) {
      fetchProyectos();
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">Gestión de Proyectos</h1>

      {error && <p className="text-red-500 text-center">{error}</p>}
      {cargando && <p className="text-gray-500 text-center">Cargando...</p>}

      <form
        onSubmit={editandoId ? handleEditar : handleCrear}
        className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-6 border"
      >
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
          <input
            name="nombre"
            type="text"
            value={form.nombre || ""}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight"
            placeholder="Nombre del proyecto"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Descripción</label>
          <textarea
            name="descripcion"
            value={form.descripcion || ""}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight"
            placeholder="Descripción del proyecto"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            {editandoId ? "Guardar Cambios" : "Crear Proyecto"}
          </button>
          {editandoId && (
            <button
              type="button"
              onClick={cancelarEditar}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        {proyectos.map((proyecto) => (
          <div
            key={proyecto.id}
            className="bg-white p-4 rounded shadow border flex justify-between items-start"
          >
            <div>
              <h3 className="text-lg font-semibold">{proyecto.nombre}</h3>
              <p className="text-gray-600">{proyecto.descripcion}</p>
            </div>
            <div className="space-x-2">
              <button
                onClick={() => iniciarEditar(proyecto)}
                className="text-blue-600 hover:underline"
              >
                Editar
              </button>
              <button
                onClick={() => handleEliminar(proyecto.id)}
                className="text-red-600 hover:underline"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Page;
