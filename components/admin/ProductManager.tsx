'use client';

import { supabase } from '@/lib/SupabaseClient';
import { useState, useEffect, FormEvent, ChangeEvent, useRef } from 'react';
import { FaTrash, FaEdit } from 'react-icons/fa'; // Importamos íconos

// Definición del tipo Producto
type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  imagen_url: string | null;
};

export default function ProductManager() {
  const [productos, setProductos] = useState<Producto[]>([]);
  
  // --- Estados del formulario ---
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState(0);
  const [categoria, setCategoria] = useState('Frios');
  const [productoImagen, setProductoImagen] = useState<File | null>(null);
  
  // --- Estados para Edición ---
  const [isEditing, setIsEditing] = useState<number | null>(null); // Guarda el ID del producto que se edita
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null); // Guarda la URL de la imagen actual
  
  // --- Estados de Feedback ---
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Referencia al formulario para hacer scroll
  const formRef = useRef<HTMLFormElement>(null);

  // --- LEER (READ) ---
  const fetchProductos = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('productos').select('*').order('id', { ascending: false });
    if (data) setProductos(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  // --- Manejador de Archivo ---
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setProductoImagen(e.target.files[0]);
    }
  };

  // --- FUNCIÓN PRINCIPAL (CREAR / ACTUALIZAR) ---
  const handleSubmitProducto = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setIsUploading(true);

    if (!nombre || !precio || !categoria) {
      setFormError('Nombre, Precio y Categoría son obligatorios.');
      setIsUploading(false);
      return;
    }

    let publicImageUrl: string | null = currentImageUrl; // Mantiene la imagen actual por defecto

    // Lógica de subida de IMAGEN NUEVA (si se seleccionó una)
    if (productoImagen) {
      // Si estamos editando y ya había una foto, borramos la antigua
      if (isEditing && currentImageUrl) {
        try {
          const url = new URL(currentImageUrl);
          const oldFilePath = url.pathname.split('/imagenes/')[1];
          await supabase.storage.from('imagenes').remove([oldFilePath]);
        } catch (e) {
          console.warn("No se pudo borrar la imagen antigua:", e);
        }
      }
      
      // Subimos la nueva foto
      const filePath = `productos/${Date.now()}_${productoImagen.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('imagenes').upload(filePath, productoImagen);

      if (uploadError) {
        setFormError(`Error al subir imagen: ${uploadError.message}`);
        setIsUploading(false);
        return;
      }
      const { data: urlData } = supabase.storage.from('imagenes').getPublicUrl(uploadData.path);
      publicImageUrl = urlData.publicUrl;
    }

    // --- DECISIÓN: ¿ACTUALIZAR (UPDATE) O INSERTAR (CREATE)? ---
    if (isEditing) {
      // --- MODO UPDATE ---
      const { data, error } = await supabase
        .from('productos')
        .update({ 
          nombre, 
          descripcion: descripcion || null, 
          precio, 
          categoria, 
          imagen_url: publicImageUrl 
        })
        .eq('id', isEditing)
        .select();

      setIsUploading(false);
      if (error) {
        setFormError(`Error al actualizar producto: ${error.message}`);
      } else if (data) {
        setFormSuccess('¡Producto actualizado con éxito!');
        setProductos(productos.map(p => (p.id === isEditing ? data[0] : p)));
        resetForm();
      }
    } else {
      // --- MODO CREATE ---
      const { data, error } = await supabase
        .from('productos')
        .insert([{ nombre, descripcion: descripcion || null, precio, categoria, imagen_url: publicImageUrl }])
        .select();
      
      setIsUploading(false);
      if (error) {
        setFormError(`Error al crear producto: ${error.message}`);
      } else if (data) {
        setFormSuccess('¡Producto creado con éxito!');
        setProductos([data[0], ...productos]);
        resetForm();
      }
    }
  };

  // --- Iniciar Edición ---
  const handleEditClick = (producto: Producto) => {
    setIsEditing(producto.id);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion || '');
    setPrecio(producto.precio);
    setCategoria(producto.categoria);
    setCurrentImageUrl(producto.imagen_url || null);
    setProductoImagen(null);
    setFormError(null);
    setFormSuccess(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  // --- Resetear/Cancelar Formulario ---
  const resetForm = () => {
    setIsEditing(null);
    setNombre('');
    setDescripcion('');
    setPrecio(0);
    setCategoria('Frios');
    setProductoImagen(null);
    setCurrentImageUrl(null);
    (document.getElementById('producto-form') as HTMLFormElement)?.reset();
  };

  // --- ELIMINAR (DELETE) ---
  const handleDeleteProducto = async (id: number, imageUrl: string | null) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este producto? Esta acción no se puede deshacer.')) {
      return;
    }
    setFormError(null);
    setFormSuccess(null);

    try {
      // Paso 1: Borrar la imagen del Storage (si existe)
      if (imageUrl) {
        const url = new URL(imageUrl);
        const filePath = url.pathname.split('/imagenes/')[1];
        const { error: storageError } = await supabase.storage.from('imagenes').remove([filePath]);
        if (storageError) {
          throw new Error(`Error al borrar la imagen: ${storageError.message}`);
        }
      }
      // Paso 2: Borrar el producto de la DB
      const { error: dbError } = await supabase.from('productos').delete().eq('id', id);
      if (dbError) {
        throw new Error(`Error al borrar el producto: ${dbError.message}`);
      }
      // Paso 3: Actualizar la UI
      setProductos(productos.filter(p => p.id !== id));
      setFormSuccess('¡Producto eliminado con éxito!');
    } catch (error: any) {
      setFormError(error.message);
    }
  };

  return (
    <section>
      {/* Mensajes de feedback */}
      <div className="text-center mb-4">
        {isUploading && <p className="text-blue-600">Subiendo imagen, por favor espera...</p>}
        {formSuccess && <p className="text-green-600">{formSuccess}</p>}
        {formError && <p className="text-red-600">{formError}</p>}
      </div>
      
      {/* Formulario de Producto */}
      <div className="mb-12 p-6 bg-white rounded-lg shadow" >
        <form id="producto-form" onSubmit={handleSubmitProducto} className="space-y-4" ref={formRef}>
          {/* Título dinámico */}
          <h2 className="text-2xl font-semibold mb-4">
            {isEditing ? `Editando: ${nombre}` : 'Agregar Nuevo Producto (Carta)'}
          </h2>
          
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre del Producto</label>
            <input type="text" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">Descripción (Opcional)</label>
            <input type="text" id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="precio" className="block text-sm font-medium text-gray-700">Precio (Ej: 4990)</label>
            <input type="number" id="precio" value={precio} onChange={(e) => setPrecio(parseInt(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label htmlFor="categoria" className="block text-sm font-medium text-gray-700">Categoría</label>
            <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm">
              <option value="Frios">Rolls Fríos</option>
              <option value="Calientes">Rolls Calientes (Fritos)</option>
              <option value="Bebidas">Bebidas</option>
              <option value="Postres">Postres</option>
              <option value="Otros">Otros</option>
            </select>
          </div>

          {/* Vista previa de la imagen actual (al editar) */}
          {isEditing && currentImageUrl && !productoImagen && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Imagen Actual</label>
              <img src={currentImageUrl} alt="Imagen actual" className="w-24 h-24 rounded-md object-cover mt-1"/>
              <p className="text-xs text-gray-500">Selecciona un archivo nuevo para reemplazarla.</p>
            </div>
          )}

          <div>
            <label htmlFor="productoImagen" className="block text-sm font-medium text-gray-700">
              {isEditing ? 'Reemplazar Imagen (Opcional)' : 'Imagen del Producto (Opcional)'}
            </label>
            <input type="file" id="productoImagen" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>
          
          {/* Botones dinámicos */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isUploading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isUploading ? 'Guardando...' : (isEditing ? 'Actualizar Producto' : 'Guardar Producto')}
            </button>
            {/* Botón de Cancelar Edición */}
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="flex-none bg-gray-500 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-gray-600"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>
      
      {/* Lista de Productos */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">Productos Actuales</h2>
        {loading ? <p>Cargando productos...</p> : productos.length === 0 ? <p>Aún no hay productos.</p> : (
          <ul className="divide-y divide-gray-200">
            {productos.map((producto) => (
              <li key={producto.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {producto.imagen_url && <img src={producto.imagen_url} alt={producto.nombre} className="w-16 h-16 rounded-md object-cover"/>}
                  <div>
                    <h3 className="text-lg font-medium">{producto.nombre} - ({producto.categoria})</h3>
                    <p className="text-gray-600">{producto.descripcion || 'Sin descripción'}</p>
                    <p className="text-gray-800 font-semibold">${producto.precio}</p>
                  </div>
                </div>
                
                {/* Botones de Acción */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditClick(producto)}
                    className="text-blue-500 hover:text-blue-700 p-2 rounded-full hover:bg-blue-100"
                    aria-label="Editar producto"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDeleteProducto(producto.id, producto.imagen_url)}
                    className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100"
                    aria-label="Eliminar producto"
                  >
                    <FaTrash />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}