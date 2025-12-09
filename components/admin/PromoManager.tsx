'use client';

import { supabase } from '@/lib/SupabaseClient';
import { useState, useEffect, FormEvent, ChangeEvent, useRef } from 'react';
import { FaTrash, FaEdit } from 'react-icons/fa'; // Importamos íconos

// Definición del tipo Promocion
type Promocion = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  imagen_url: string | null;
};

export default function PromoManager() {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  
  // --- Estados del formulario ---
  const [promoNombre, setPromoNombre] = useState('');
  const [promoDescripcion, setPromoDescripcion] = useState('');
  const [promoPrecio, setPromoPrecio] = useState(0);
  const [promoImagen, setPromoImagen] = useState<File | null>(null);
  
  // --- Estados para Edición ---
  const [isEditing, setIsEditing] = useState<number | null>(null); // Guarda el ID
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null); // Guarda la URL de la imagen
  
  // --- Estados de Feedback ---
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Referencia al formulario para hacer scroll
  const formRef = useRef<HTMLFormElement>(null);

  // --- LEER (READ) ---
  const fetchPromociones = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('promociones').select('*').order('id', { ascending: false });
    if (data) setPromociones(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPromociones();
  }, []);

  // --- Manejador de Archivo ---
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPromoImagen(e.target.files[0]);
    }
  };

  // --- FUNCIÓN PRINCIPAL (CREAR / ACTUALIZAR) ---
  const handleSubmitPromocion = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setIsUploading(true);

    if (!promoNombre || !promoPrecio) {
      setFormError('Nombre y Precio son obligatorios.');
      setIsUploading(false);
      return;
    }

    let publicImageUrl: string | null = currentImageUrl; // Mantiene la imagen actual

    // Lógica de subida de IMAGEN NUEVA
    if (promoImagen) {
      // Si editamos y había foto, borramos la antigua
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
      const filePath = `promos/${Date.now()}_${promoImagen.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('imagenes').upload(filePath, promoImagen);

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
        .from('promociones')
        .update({ 
          nombre: promoNombre, 
          descripcion: promoDescripcion || null, 
          precio: promoPrecio, 
          imagen_url: publicImageUrl 
        })
        .eq('id', isEditing)
        .select();

      setIsUploading(false);
      if (error) {
        setFormError(`Error al actualizar promoción: ${error.message}`);
      } else if (data) {
        setFormSuccess('¡Promoción actualizada con éxito!');
        setPromociones(promociones.map(p => (p.id === isEditing ? data[0] : p)));
        resetForm();
      }
    } else {
      // --- MODO CREATE ---
      const { data, error } = await supabase
        .from('promociones')
        .insert([{ nombre: promoNombre, descripcion: promoDescripcion || null, precio: promoPrecio, imagen_url: publicImageUrl }])
        .select();
      
      setIsUploading(false);
      if (error) {
        setFormError(`Error al crear promoción: ${error.message}`);
      } else if (data) {
        setFormSuccess('¡Promoción creada con éxito!');
        setPromociones([data[0], ...promociones]);
        resetForm();
      }
    }
  };

  // --- Iniciar Edición ---
  const handleEditClick = (promo: Promocion) => {
    setIsEditing(promo.id);
    setPromoNombre(promo.nombre);
    setPromoDescripcion(promo.descripcion || '');
    setPromoPrecio(promo.precio);
    setCurrentImageUrl(promo.imagen_url || null);
    setPromoImagen(null);
    setFormError(null);
    setFormSuccess(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  // --- Resetear/Cancelar Formulario ---
  const resetForm = () => {
    setIsEditing(null);
    setPromoNombre('');
    setPromoDescripcion('');
    setPromoPrecio(0);
    setPromoImagen(null);
    setCurrentImageUrl(null);
    (document.getElementById('promo-form') as HTMLFormElement)?.reset();
  };

  // --- ELIMINAR (DELETE) ---
  const handleDeletePromocion = async (id: number, imageUrl: string | null) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta promoción?')) {
      return;
    }
    setFormError(null);
    setFormSuccess(null);

    try {
      // Paso 1: Borrar la imagen del Storage
      if (imageUrl) {
        const url = new URL(imageUrl);
        const filePath = url.pathname.split('/imagenes/')[1];
        const { error: storageError } = await supabase.storage.from('imagenes').remove([filePath]);
        if (storageError) {
          throw new Error(`Error al borrar la imagen: ${storageError.message}`);
        }
      }
      // Paso 2: Borrar la promo de la DB
      const { error: dbError } = await supabase.from('promociones').delete().eq('id', id);
      if (dbError) {
        throw new Error(`Error al borrar la promoción: ${dbError.message}`);
      }
      // Paso 3: Actualizar la UI
      setPromociones(promociones.filter(p => p.id !== id));
      setFormSuccess('¡Promoción eliminada con éxito!');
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

      {/* Formulario de Promoción */}
      <div className="mb-12 p-6 bg-white rounded-lg shadow">
        <form id="promo-form" onSubmit={handleSubmitPromocion} className="space-y-4" ref={formRef}>
          {/* Título dinámico */}
          <h2 className="text-2xl font-semibold mb-4">
            {isEditing ? `Editando: ${promoNombre}` : 'Agregar Nueva Promoción'}
          </h2>
          
          <div>
            <label htmlFor="promoNombre" className="block text-sm font-medium text-gray-700">Nombre de la Promoción</label>
            <input type="text" id="promoNombre" value={promoNombre} onChange={(e) => setPromoNombre(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" required />
          </div>
          <div>
            <label htmlFor="promoDescripcion" className="block text-sm font-medium text-gray-700">Descripción (Opcional)</label>
            <input type="text" id="promoDescripcion" value={promoDescripcion} onChange={(e) => setPromoDescripcion(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="promoPrecio" className="block text-sm font-medium text-gray-700">Precio (Ej: 9990)</label>
            <input type="number" id="promoPrecio" value={promoPrecio} onChange={(e) => setPromoPrecio(parseInt(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" required />
          </div>

          {/* Vista previa de la imagen actual (al editar) */}
          {isEditing && currentImageUrl && !promoImagen && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Imagen Actual</label>
              <img src={currentImageUrl} alt="Imagen actual" className="w-24 h-24 rounded-md object-cover mt-1"/>
              <p className="text-xs text-gray-500">Selecciona un archivo nuevo para reemplazarla.</p>
            </div>
          )}

          <div>
            <label htmlFor="promoImagen" className="block text-sm font-medium text-gray-700">
              {isEditing ? 'Reemplazar Imagen (Opcional)' : 'Imagen de la Promoción (Opcional)'}
            </label>
            <input type="file" id="promoImagen" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
          </div>
          
          {/* Botones dinámicos */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isUploading}
              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-green-700 disabled:bg-gray-400"
            >
              {isUploading ? 'Guardando...' : (isEditing ? 'Actualizar Promoción' : 'Guardar Promoción')}
            </button>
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

      {/* Lista de Promociones */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">Promociones Actuales</h2>
        {loading ? <p>Cargando promociones...</p> : promociones.length === 0 ? <p>Aún no hay promociones.</p> : (
          <ul className="divide-y divide-gray-200">
            {promociones.map((promo) => (
              <li key={promo.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {promo.imagen_url && <img src={promo.imagen_url} alt={promo.nombre} className="w-16 h-16 rounded-md object-cover"/>}
                  <div>
                    <h3 className="text-lg font-medium">{promo.nombre}</h3>
                    <p className="text-gray-600">{promo.descripcion || 'Sin descripción'}</p>
                    <p className="text-gray-800 font-semibold">${promo.precio}</p>
                  </div>
                </div>
                
                {/* Botones de Acción */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditClick(promo)}
                    className="text-blue-500 hover:text-blue-700 p-2 rounded-full hover:bg-blue-100"
                    aria-label="Editar promoción"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDeletePromocion(promo.id, promo.imagen_url)}
                    className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100"
                    aria-label="Eliminar promoción"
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