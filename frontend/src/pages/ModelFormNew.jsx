import { useState } from 'react';
import axios from 'axios';
import '../styles/modelForm.css';
import '../styles/photoUpload.css';

function ModelForm() {
  const [formData, setFormData] = useState({
    // Datos personales
    apellido_paterno: '',
    apellido_materno: '',
    nombres: '',
    fecha_nacimiento: '',
    sexo: '',
    
    // Datos de contacto
    celular: '',
    email_contacto: '',
    
    // Datos antropométricos
    cintura: '',
    cadera: '',
    busto: '',
    talla_camisa: '',
    talla_general: '',
    talla_zapato: '',
    color_ojos: '',
    tatuajes_marcas: '',
    altura: '',
    peso: '',
    
    // Experiencias
    experiencias: [{ titulo: '', descripcion: '', fecha_evento: '' }],
    
    // Redes sociales
    redes_sociales: [{ tipo_red: '', url: '' }]
  });

  const [fotos, setFotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleExperienciaChange = (index, field, value) => {
    const newExperiencias = [...formData.experiencias];
    newExperiencias[index] = { ...newExperiencias[index], [field]: value };
    setFormData({ ...formData, experiencias: newExperiencias });
  };

  const handleRedSocialChange = (index, field, value) => {
    const newRedes = [...formData.redes_sociales];
    newRedes[index] = { ...newRedes[index], [field]: value };
    setFormData({ ...formData, redes_sociales: newRedes });
  };

  const addExperiencia = () => {
    setFormData({
      ...formData,
      experiencias: [...formData.experiencias, { titulo: '', descripcion: '', fecha_evento: '' }]
    });
  };

  const removeExperiencia = (index) => {
    const newExperiencias = formData.experiencias.filter((_, i) => i !== index);
    setFormData({ ...formData, experiencias: newExperiencias });
  };

  const addRedSocial = () => {
    setFormData({
      ...formData,
      redes_sociales: [...formData.redes_sociales, { tipo_red: '', url: '' }]
    });
  };

  const removeRedSocial = (index) => {
    const newRedes = formData.redes_sociales.filter((_, i) => i !== index);
    setFormData({ ...formData, redes_sociales: newRedes });
  };

  const [fotoError, setFotoError] = useState('');

  const handleFotosChange = (e) => {
    const newFiles = Array.from(e.target.files);
    const maxSize = 4 * 1024 * 1024; // 4MB
    const invalidFiles = newFiles.filter(file => file.size > maxSize);
    
    if (invalidFiles.length > 0) {
      setFotoError(`Las siguientes fotos exceden el límite de 4MB: ${invalidFiles.map(f => f.name).join(', ')}`);
      return;
    }
    
    // Filtrar archivos duplicados por nombre
    const validNewFiles = newFiles.filter(newFile => {
      return !fotos.some(existingFile => existingFile.name === newFile.name);
    });

    setFotoError('');
    setFotos(prevFotos => [...prevFotos, ...validNewFiles]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const formDataToSend = new FormData();

      // Datos personales
      formDataToSend.append('nombre_completo', `${formData.nombres} ${formData.apellido_paterno} ${formData.apellido_materno}`.trim());
      formDataToSend.append('fecha_nacimiento', formData.fecha_nacimiento);
      formDataToSend.append('genero', formData.sexo);
      formDataToSend.append('celular', formData.celular);
      formDataToSend.append('email_contacto', formData.email_contacto);
      formDataToSend.append('redes_sociales', JSON.stringify(formData.redes_sociales));

      // Datos antropométricos
      formDataToSend.append('altura', formData.altura);
      formDataToSend.append('peso', formData.peso);
      formDataToSend.append('medida_busto', formData.busto);
      formDataToSend.append('medida_cintura', formData.cintura);
      formDataToSend.append('medida_cadera', formData.cadera);
      formDataToSend.append('medida_calzado', formData.talla_zapato);
      formDataToSend.append('color_ojos', formData.color_ojos);
      formDataToSend.append('color_cabello', ''); // Agregar al formulario si es necesario
      formDataToSend.append('talla_camisa', formData.talla_camisa);
      formDataToSend.append('tipo_cuerpo', formData.talla_general);
      formDataToSend.append('tatuajes_marcas', formData.tatuajes_marcas);

      // Experiencias
      formDataToSend.append('experiencias', JSON.stringify(formData.experiencias));

      // Fotos
      if (fotos.length > 0) {
        fotos.forEach(foto => {
          formDataToSend.append('fotos', foto);
        });
      }

      const response = await axios.post('http://localhost:3001/api/modelos', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setSuccess(true);
      setFormData({
        apellido_paterno: '',
        apellido_materno: '',
        nombres: '',
        fecha_nacimiento: '',
        sexo: '',
        celular: '',
        email_contacto: '',
        cintura: '',
        cadera: '',
        busto: '',
        talla_camisa: '',
        talla_general: '',
        talla_zapato: '',
        color_ojos: '',
        tatuajes_marcas: '',
        altura: '',
        peso: '',
        experiencias: [{ titulo: '', descripcion: '', fecha_evento: '' }],
        redes_sociales: [{ tipo_red: '', url: '' }]
      });
      setFotos([]);
      
    } catch (error) {
      setError(error.response?.data?.message || 'Error al registrar el modelo');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="model-form-container">
      <form onSubmit={handleSubmit}>
        {/* Datos Personales */}
        <div className="form-section">
          <div className="section-header">
            <h2>Datos Personales</h2>
          </div>
          <div className="section-content">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Apellido Paterno</label>
                <input
                  type="text"
                  name="apellido_paterno"
                  className="form-control"
                  value={formData.apellido_paterno}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Apellido Materno</label>
                <input
                  type="text"
                  name="apellido_materno"
                  className="form-control"
                  value={formData.apellido_materno}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nombres</label>
                <input
                  type="text"
                  name="nombres"
                  className="form-control"
                  value={formData.nombres}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de Nacimiento</label>
                <input
                  type="date"
                  name="fecha_nacimiento"
                  className="form-control"
                  value={formData.fecha_nacimiento}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sexo</label>
                <select
                  name="sexo"
                  className="form-control"
                  value={formData.sexo}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Femenino">Femenino</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Datos de Contacto */}
        <div className="form-section">
          <div className="section-header">
            <h2>Datos de Contacto</h2>
          </div>
          <div className="section-content">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Celular</label>
                <input
                  type="tel"
                  name="celular"
                  className="form-control"
                  value={formData.celular}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email de Contacto</label>
                <input
                  type="email"
                  name="email_contacto"
                  className="form-control"
                  value={formData.email_contacto}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Datos Antropométricos */}
        <div className="form-section">
          <div className="section-header">
            <h2>Datos Antropométricos</h2>
          </div>
          <div className="section-content">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Cintura (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  name="cintura"
                  className="form-control"
                  value={formData.cintura}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Cadera (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  name="cadera"
                  className="form-control"
                  value={formData.cadera}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Busto (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  name="busto"
                  className="form-control"
                  value={formData.busto}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Talla de Camisa</label>
                <select
                  name="talla_camisa"
                  className="form-control"
                  value={formData.talla_camisa}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Talla General</label>
                <select
                  name="talla_general"
                  className="form-control"
                  value={formData.talla_general}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Talla de Zapato</label>
                <input
                  type="text"
                  name="talla_zapato"
                  className="form-control"
                  value={formData.talla_zapato}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Color de Ojos</label>
                <input
                  type="text"
                  name="color_ojos"
                  className="form-control"
                  value={formData.color_ojos}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Altura (m)</label>
                <input
                  type="number"
                  step="0.01"
                  name="altura"
                  className="form-control"
                  value={formData.altura}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="peso"
                  className="form-control"
                  value={formData.peso}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tatuajes o Marcas Distintivas</label>
              <textarea
                name="tatuajes_marcas"
                className="form-control"
                value={formData.tatuajes_marcas}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>
        </div>

        {/* Redes Sociales */}
        <div className="form-section">
          <div className="section-header">
            <h2>Redes Sociales</h2>
          </div>
          <div className="section-content">
            {formData.redes_sociales.map((red, index) => (
              <div key={index} className="social-media-entry">
                <select
                  className="form-control"
                  value={red.tipo_red}
                  onChange={(e) => handleRedSocialChange(index, 'tipo_red', e.target.value)}
                  required
                >
                  <option value="">Seleccionar red social...</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Twitter">Twitter</option>
                  <option value="YouTube">YouTube</option>
                </select>
                <input
                  type="url"
                  className="form-control"
                  placeholder="URL del perfil"
                  value={red.url}
                  onChange={(e) => handleRedSocialChange(index, 'url', e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeRedSocial(index)}
                >
                  <i className="fas fa-times-circle"></i>
                  Eliminar
                </button>
              </div>
            ))}
            <div className="buttons-container">
              <button type="button" className="btn-add" onClick={addRedSocial}>
                <i className="fas fa-plus-circle"></i>
                Agregar Red Social
              </button>
            </div>
          </div>
        </div>

        {/* Experiencia */}
        <div className="form-section">
          <div className="section-header">
            <h2>Experiencia</h2>
          </div>
          <div className="section-content">
            {formData.experiencias.map((exp, index) => (
              <div key={index} className="experience-entry">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Título</label>
                    <input
                      type="text"
                      className="form-control"
                      value={exp.titulo}
                      onChange={(e) => handleExperienciaChange(index, 'titulo', e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fecha</label>
                    <input
                      type="date"
                      className="form-control"
                      value={exp.fecha_evento}
                      onChange={(e) => handleExperienciaChange(index, 'fecha_evento', e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-control"
                    value={exp.descripcion}
                    onChange={(e) => handleExperienciaChange(index, 'descripcion', e.target.value)}
                    rows="2"
                    required
                  />
                </div>
                <div className="buttons-container">
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeExperiencia(index)}
                  >
                    <i className="fas fa-trash-alt"></i>
                    Eliminar Experiencia
                  </button>
                </div>
              </div>
            ))}
            <div className="buttons-container">
              <button type="button" className="btn-add" onClick={addExperiencia}>
                <i className="fas fa-plus-circle"></i>
                Agregar Experiencia
              </button>
            </div>
          </div>
        </div>

        {/* Fotos */}
        <div className="form-section">
          <div className="section-header">
            <h2>Fotos del Book</h2>
          </div>
          <div className="section-content">
            <div className="upload-area">
              <input
                type="file"
                className="form-control"
                multiple
                accept="image/*"
                onChange={handleFotosChange}
                id="foto-input"
              />
              <div className="upload-info">
                <i className="fas fa-cloud-upload-alt"></i>
                <p>Arrastra las fotos aquí o haz clic para seleccionar</p>
                <p className="text-primary">
                  <i className="fas fa-plus-circle me-1"></i>
                  Puedes seleccionar múltiples fotos a la vez
                </p>
                <small>Máximo 4MB por foto. Formatos: JPG, PNG</small>
                {fotos.length > 0 && (
                  <div className="mt-2 text-success">
                    <i className="fas fa-images me-1"></i>
                    {fotos.length} {fotos.length === 1 ? 'foto seleccionada' : 'fotos seleccionadas'}
                  </div>
                )}
              </div>
            </div>
            {fotoError && (
              <div className="alert alert-danger mt-2">
                <i className="fas fa-exclamation-circle me-2"></i>
                {fotoError}
              </div>
            )}
            {fotos.length > 0 && (
              <div className="photos-grid">
                {fotos.map((foto, index) => (
                  <div key={index} className="photo-item">
                    <div className="photo-preview-container">
                      <img 
                        src={URL.createObjectURL(foto)} 
                        alt={`Preview ${index + 1}`}
                        className="photo-preview-image"
                      />
                      <button
                        type="button"
                        className="remove-photo-btn"
                        onClick={() => {
                          const newFotos = fotos.filter((_, i) => i !== index);
                          setFotos(newFotos);
                        }}
                        title="Eliminar foto"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                      <div className="photo-info-overlay">
                        <div className="d-flex justify-content-between align-items-center">
                          <span>{foto.name}</span>
                          <span>{(foto.size / (1024 * 1024)).toFixed(1)} MB</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mensajes y Botón de envío */}
        <div className="submit-section">
          {error && <div className="error-message">{error}</div>}
          {success && (
            <div className="success-message">
              ¡Modelo registrado exitosamente!
            </div>
          )}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrar Modelo'}
          </button>
        </div>

        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
          </div>
        )}
      </form>
    </div>
  );
}

export default ModelForm;