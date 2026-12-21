'use client';
import BotonInstrucciones from '@/components/ayuda/BotonInstrucciones';

import { getFechaColombia, getHoraColombia, sumarMinutosHora } from '@/lib/dateUtils';
import { useState, useEffect, useMemo, useRef } from 'react';
import { api } from '@/lib/api';
import ProfessionalModal from '@/components/booking/ProfessionalModal';
import PaymentMethodModal from '@/components/booking/PaymentMethodModal';
import ProductoModal, { ProductoSeleccionado } from '@/components/admin/ProductoModal';
import MiAgendaTab from '@/components/admin/MiAgendaTab';
import ProfesionalCajaPage from '@/components/admin/ProfesionalCajaPage';
import HorarioSemanalModal from '@/components/admin/HorarioSemanalModal';
import FullScreenButton from '@/components/ui/FullScreenButton';

// ← ← ← CSS PARA OCULTAR SPINNERS DE INPUTS NUMBER ← ← ←
const hideNumberSpinners = `
  input[type="number"]::-webkit-outer-spin-button,
  input[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"] {
    -moz-appearance: textfield;
    appearance: textfield;
  }
`;

// ← ← ← INTERFACES ← ← ←
interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  icono: string;
  imagen: string | null;
  imagen_url: string | null;
  orden: number;
  activo: boolean;
  servicios_count: number;
}

interface Servicio {
  id: number;
  nombre: string;
  slug: string;
  precio_min: string | number;
  precio_max: string | null;
  duracion: string;
  categoria: number;
  categoria_nombre: string;
  imagen: string | null;
  imagen_url: string | null;
}

interface Producto {
  id: number;
  nombre: string;
  marca: string;
  precio_venta: string | number;
  stock_actual: number;
  categoria_nombre: string;
  imagen_url: string | null;
}

interface Profesional {
  id: number;
  nombre: string;
  titulo: string;
  especialidad: string;
  foto: string | null;
  foto_url: string | null;
  activo: boolean;
}

interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  email: string;
  esRegistrado: boolean;
  userId?: number;
}

interface NuevoClienteData {
  nombre: string;
  telefono: string;
  email: string;
}

interface CitaProductoForm {
  productoId: number;
  productoNombre: string;
  productoMarca: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

interface ReciboItem {
  id: string;
  tipo: 'servicio' | 'producto';
  servicioId?: number;
  productoId?: number;
  descripcion: string;
  categoria: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  duracion?: string;
  profesionalId?: number;
  profesionalNombre?: string;
  imagenUrl?: string | null;
  productosAsociados: CitaProductoForm[];
  stockActual?: number;
  citaId?: number;
  codigoReserva?: string;
}

interface PropinaDistribucion {
  profesionalId: number;
  nombre: string;
  monto: number;
  porcentaje: number;
}

type TabType = 'ventas' | 'mi-agenda' | 'caja';

const getFechaLocal = getFechaColombia;

const getHoraLocal = getHoraColombia;

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value).replace('COP', '$').trim();
};

const getImageUrl = (imagenPath: string | null, imagenUrl?: string | null): string | null => {
  const API_DOMAIN = 'https://api.dzsalon.com';
  
  if (imagenUrl) {
    if (imagenUrl.startsWith('https://api.dzsalon.com')) return imagenUrl;
    if (imagenUrl.startsWith('/')) return `${API_DOMAIN}${imagenUrl}`;
    if (imagenUrl.startsWith('http')) {
      return imagenUrl
        .replace(/https?:\/\/127\.0\.0\.1/, API_DOMAIN)
        .replace(/https?:\/\/localhost/, API_DOMAIN)
        .replace(/https?:\/\/179\.43\.112\.64/, API_DOMAIN);
    }
  }
  
  if (!imagenPath) return null;
  if (imagenPath.startsWith('http')) {
    return imagenPath
      .replace(/https?:\/\/127\.0\.0\.1/, API_DOMAIN)
      .replace(/https?:\/\/localhost/, API_DOMAIN)
      .replace(/https?:\/\/179\.43\.112\.64/, API_DOMAIN);
  }
  
  const imagePath = imagenPath.startsWith('/') ? imagenPath : `/${imagenPath}`;
  return `${API_DOMAIN}${imagePath}`;
};

export default function ProfesionalPage() {
  const solicitudPendienteRef = useRef<string | null>(null);
  const propinaPendienteRef = useRef<string | null>(null);
  const [pendienteRecibo, setPendienteRecibo] = useState(false);
  const creandoReciboRef = useRef(false);
  const operacionReciboRef = useRef<string | null>(null);
  const [creandoRecibo, setCreandoRecibo] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('ventas');
  
  // ← Datos principales
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);

  const [itemParaProfesional, setItemParaProfesional] = useState<ReciboItem | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  
  // ← Búsquedas
  const [serviceSearchTerm, setServiceSearchTerm] = useState('');
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [clienteSearchTerm, setClienteSearchTerm] = useState('');
  
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(null);
  
  // ← Modales
  const [showClientModal, setShowClientModal] = useState(false);
  const [showProfessionalModal, setShowProfessionalModal] = useState(false);
  const [showPaymentMethodModal, setShowPaymentMethodModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [productoModalOpen, setProductoModalOpen] = useState(false);
  const [itemParaProductos, setItemParaProductos] = useState<ReciboItem | null>(null);
  
  // ← Datos del recibo
  const [reciboItems, setReciboItems] = useState<ReciboItem[]>([]);
  const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState<number | null>(null);
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [clienteEmail, setClienteEmail] = useState('');
  
  // ← Propina y pago
  const [propinaTotal, setPropinaTotal] = useState(0);
  const [propinaMetodo, setPropinaMetodo] = useState<'equitativa' | 'proporcional' | 'manual'>('equitativa');
  const [propinaDistribucion, setPropinaDistribucion] = useState<PropinaDistribucion[]>([]);
  const [metodoPago, setMetodoPago] = useState<string>('bold');
  const [metodoPagoSeleccionadoId, setMetodoPagoSeleccionadoId] = useState<number | null>(null);
  
  // ← Datos adicionales
  const [datosAdicionalesOpen, setDatosAdicionalesOpen] = useState(false);
  const [fechaCita, setFechaCita] = useState(getFechaLocal());
  const [horaInicio, setHoraInicio] = useState(getHoraLocal());
  const [notasCliente, setNotasCliente] = useState('');

  // ← Control de acordeón
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // ← Búsqueda desde backend
  const [busquedaBackendServicios, setBusquedaBackendServicios] = useState<Servicio[]>([]);
  const [loadingBusqueda, setLoadingBusqueda] = useState(false);

  // ← Horario semanal
  const [modalHorarioSemanaOpen, setModalHorarioSemanaOpen] = useState(false);
  const [profesionalParaHorario, setProfesionalParaHorario] = useState<any>(null);
  
  // ← Nuevo cliente
  const [nuevoClienteData, setNuevoClienteData] = useState<NuevoClienteData>({
    nombre: '',
    telefono: '',
    email: ''
  });

  // ← ← ← NUEVO: Estado para el profesional autenticado ← ← ←
  const [miProfesionalId, setMiProfesionalId] = useState<number | null>(null);
  const [miProfesionalNombre, setMiProfesionalNombre] = useState<string>('');

  // ← ← ← NUEVO: Estado para sesión de caja ← ← ←
  const [sesionActiva, setSesionActiva] = useState<boolean | null>(null);
  const [loadingSesion, setLoadingSesion] = useState(true);

  // ← API config
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.dzsalon.com/api';
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;

  // ← Toggle del acordeón
  const toggleItemExpanded = (itemId: string) => {
    setExpandedItemId(prev => prev === itemId ? null : itemId);
  };

  // ← ← ← NUEVO: Verificar sesión de caja activa al montar ← ← ←
  useEffect(() => {
    async function verificarSesion() {
      try {
        const res = await fetch(`${apiUrl}/caja/sesiones/activa-global/`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (res.ok) {
          setSesionActiva(true);
        } else {
          setSesionActiva(false);
        }
      } catch (err) {
        console.error('❌ Error verificando sesión de caja:', err);
        setSesionActiva(false);
      } finally {
        setLoadingSesion(false);
      }
    }
    verificarSesion();
  }, [apiUrl, token]);

  // ← Búsqueda con debounce
  useEffect(() => {
    if (!serviceSearchTerm.trim()) {
      setBusquedaBackendServicios([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingBusqueda(true);
      try {
        const res = await fetch(
          `${apiUrl}/servicios/?search=${encodeURIComponent(serviceSearchTerm)}&activo=true&page_size=100`,
          { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
        );
        if (res.ok) {
          const data = await res.json();
          const results = Array.isArray(data) ? data : (data.results || []);
          setBusquedaBackendServicios(results);
        }
      } catch (err) {
        console.error('❌ Error buscando servicios:', err);
      } finally {
        setLoadingBusqueda(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [serviceSearchTerm, apiUrl, token]);
  
  // ← ← ← CARGA DE DATOS INICIAL + DETECTAR PROFESIONAL ACTUAL ← ← ←
  useEffect(() => {
    async function loadData() {
      try {
        console.log('🔍 [ProfesionalPage] Cargando datos iniciales...');
        
        try {
          console.log('🔍 [ProfesionalPage] Detectando profesional del usuario...');
          const resProf = await fetch(`${apiUrl}/profesional-user/mis-profesionales/`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          });
          
          if (resProf.ok) {
            const dataProf = await resProf.json();
            if (dataProf.profesionales && dataProf.profesionales.length > 0) {
              const miProf = dataProf.profesionales[0];
              setMiProfesionalId(miProf.profesional);
              setMiProfesionalNombre(miProf.profesional_nombre);
            }
          }
        } catch (err) {
          console.error('❌ [ProfesionalPage] Error detectando profesional:', err);
        }
        
        const categoriasRes = await fetch(`${apiUrl}/categorias/?activo=true&ordering=orden`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const categoriasData = await categoriasRes.json();
        const categoriasList = Array.isArray(categoriasData) ? categoriasData : (categoriasData.results || []);
        setCategorias(categoriasList);
        
        const [productosData, profsData] = await Promise.all([
          fetch(`${apiUrl}/productos/?activo=true&limit=20`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          }).then(res => res.ok ? res.json() : { results: [] }),
          api.getProfesionales(),
        ]);
        
        const productosList = Array.isArray(productosData) ? productosData : (productosData.results || []);
        const profsList = Array.isArray(profsData) ? profsData : (profsData.results || []);
        
        setProductos(productosList);
        setProfesionales(profsList);
        
      } catch (err) {
        console.error('❌ [ProfesionalPage] Error cargando datos:', err);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    async function cargarServicios() {
      if (miProfesionalId) {
        try {
          const resServicios = await fetch(
            `${apiUrl}/servicios/por-profesional-actual/`,
            { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
          );
          
          if (resServicios.ok) {
            const dataServicios = await resServicios.json();
            if (dataServicios.servicios && dataServicios.servicios.length > 0) {
              setServicios(dataServicios.servicios);
            } else {
              setServicios([]);
            }
          }
        } catch (err) {
          console.error('❌ [ProfesionalPage] Error cargando servicios del profesional:', err);
        }
      } else {
        try {
          const resServicios = await fetch(
            `${apiUrl}/servicios/?activo=true&ordering=nombre&page_size=5000&incluir_solo_caja=true`,
            { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
          );
          
          if (resServicios.ok) {
            const dataServicios = await resServicios.json();
            const serviciosList = Array.isArray(dataServicios) ? dataServicios : (dataServicios.results || []);
            setServicios(serviciosList.slice(0, 300));
          }
        } catch (err) {
          console.error('❌ [ProfesionalPage] Error cargando todos los servicios:', err);
        }
      }
    }
    
    cargarServicios();
  }, [miProfesionalId, apiUrl, token]);

  const loadClientes = async () => {
    try {
      const usuariosRes = await fetch(`${apiUrl}/usuarios/`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      let usuariosRegistrados: Cliente[] = [];
      if (usuariosRes.ok) {
        const usuariosData = await usuariosRes.json();
        const usuariosList = Array.isArray(usuariosData) ? usuariosData : (usuariosData.results || []);
        
        usuariosRegistrados = usuariosList.map((u: any) => ({
          id: u.id,
          nombre: [u.first_name, u.last_name, '-', u.username].filter(Boolean).join(' ').trim() || u.email?.split('@')[0] || 'Usuario',
          telefono: u.perfil?.telefono || u.telefono || u.username || '',
          email: u.email || '',
          esRegistrado: true,
          userId: u.id
        }));
      }
      
      const citasRes = await fetch(`${apiUrl}/citas/`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      let clientesNoRegistrados: Cliente[] = [];
      if (citasRes.ok) {
        const citasData = await citasRes.json();
        const citasList = Array.isArray(citasData) ? citasData : (citasData.results || []);
        
        const clientesMap = new Map<string, Cliente>();
        for (const cita of citasList) {
          const nombre = cita.cliente_nombre?.trim();
          const email = cita.cliente_email?.trim()?.toLowerCase();
          const clienteId = cita.cliente;
          
          if (!nombre || clienteId) continue;
          
          const key = `${nombre.toLowerCase()}|${email || ''}`;
          if (!clientesMap.has(key)) {
            clientesMap.set(key, {
              id: -Date.now() - Math.random() * 1000,
              nombre: nombre,
              telefono: cita.cliente_telefono || '',
              email: email || '',
              esRegistrado: false
            });
          }
        }
        clientesNoRegistrados = Array.from(clientesMap.values());
      }
      
      const clientesCombinadosMap = new Map<number, Cliente>();
      for (const usuario of usuariosRegistrados) clientesCombinadosMap.set(usuario.id, usuario);
      for (const cliente of clientesNoRegistrados) clientesCombinadosMap.set(cliente.id, cliente);
      
      const todosClientes = Array.from(clientesCombinadosMap.values())
        .sort((a, b) => {
          if (a.esRegistrado && !b.esRegistrado) return -1;
          if (!a.esRegistrado && b.esRegistrado) return 1;
          return a.nombre.localeCompare(b.nombre);
        });
      
      setClientes(todosClientes.slice(0, 300));
    } catch (err) {
      console.error('❌ [ProfesionalPage] Error cargando clientes:', err);
    }
  };

  useEffect(() => {
    loadClientes();
  }, []);

  useEffect(() => {
    if (showClientModal) {
      loadClientes();
    }
  }, [showClientModal]);

  const categoriasConConteo = useMemo(() => {
    const conteoPorCategoria = new Map<number, number>();
    
    servicios.forEach(servicio => {
      const catId = servicio.categoria;
      conteoPorCategoria.set(catId, (conteoPorCategoria.get(catId) || 0) + 1);
    });
    
    return categorias
      .map(cat => ({
        ...cat,
        servicios_count: conteoPorCategoria.get(cat.id) || 0
      }))
      .filter(cat => cat.servicios_count > 0);
  }, [categorias, servicios]);

  const serviciosPorCategoria = useMemo(() => {
    if (categoriaSeleccionada === null) return servicios;
    return servicios.filter(s => s.categoria === categoriaSeleccionada);
  }, [servicios, categoriaSeleccionada]);

  const serviciosFiltrados = useMemo(() => {
    if (serviceSearchTerm.trim()) {
      return busquedaBackendServicios;
    }
    return serviciosPorCategoria;
  }, [serviceSearchTerm, busquedaBackendServicios, serviciosPorCategoria]);

  const productosFiltrados = useMemo(() => {
    if (!productSearchTerm.trim()) return productos;
    const searchTerm = productSearchTerm.toLowerCase();
    return productos.filter(p => {
      const nombre = p.nombre?.toLowerCase() || '';
      const marca = p.marca?.toLowerCase() || '';
      return nombre.includes(searchTerm) || marca.includes(searchTerm);
    });
  }, [productos, productSearchTerm]);

  const [clientesBusqueda, setClientesBusqueda] = useState<Cliente[]>([]);
  useEffect(() => {
    const termino = clienteSearchTerm.trim();
    setClientesBusqueda([]);
    if (!showClientModal || termino.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${apiUrl}/clientes/registrar/?search=${encodeURIComponent(termino)}`, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
        if (!res.ok) throw new Error('Error consultando clientes');
        const data = await res.json();
        if (!controller.signal.aborted) setClientesBusqueda((data.results || []).map((u: any) => ({ id: u.id, nombre: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username, telefono: u.telefono || '', email: u.email || '', esRegistrado: true, userId: u.id })));
      } catch (err) {
        if (!controller.signal.aborted) console.error('Error consultando clientes', err);
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [clienteSearchTerm, showClientModal, apiUrl, token]);
  const clientesFiltrados = clienteSearchTerm.trim() ? clientesBusqueda : clientes;

  const subtotal = useMemo(() => {
    return reciboItems.reduce((sum, item) => sum + item.subtotal, 0);
  }, [reciboItems]);

  const total = useMemo(() => {
    return subtotal + propinaTotal;
  }, [subtotal, propinaTotal]);

  const calcularDistribucionPropina = useMemo(() => {
    if (propinaTotal <= 0) return [];
    
    const profesionalesConServicios = Array.from(
      new Set(
        reciboItems
          .filter(item => item.tipo === 'servicio' && item.profesionalId)
          .map(item => item.profesionalId)
      )
    ).map(id => profesionales.find(p => p.id === id)).filter(Boolean) as Profesional[];
    
    if (profesionalesConServicios.length === 0) return [];
    
    if (propinaMetodo === 'equitativa') {
      const montoPorPersona = propinaTotal / profesionalesConServicios.length;
      return profesionalesConServicios.map(p => ({
        profesionalId: p!.id,
        nombre: p!.nombre,
        monto: Math.round(montoPorPersona),
        porcentaje: Math.round(100 / profesionalesConServicios.length)
      }));
    }
    
    if (propinaMetodo === 'proporcional') {
      const subtotalesPorProfesional = new Map<number, number>();
      
      reciboItems
        .filter(item => item.tipo === 'servicio' && item.profesionalId)
        .forEach(item => {
          const current = subtotalesPorProfesional.get(item.profesionalId!) || 0;
          subtotalesPorProfesional.set(item.profesionalId!, current + item.subtotal);
        });
      
      const totalServicios = Array.from(subtotalesPorProfesional.values()).reduce((a, b) => a + b, 0);
      
      if (totalServicios === 0) return [];
      
      return Array.from(subtotalesPorProfesional.entries()).map(([profId, subtotal]) => {
        const profesional = profesionales.find(p => p.id === profId);
        const porcentaje = (subtotal / totalServicios) * 100;
        return {
          profesionalId: profId,
          nombre: profesional?.nombre || 'Desconocido',
          monto: Math.round(propinaTotal * (porcentaje / 100)),
          porcentaje: Math.round(porcentaje)
        };
      });
    }
    
    return profesionalesConServicios.map(p => ({
      profesionalId: p!.id,
      nombre: p!.nombre,
      monto: 0,
      porcentaje: 0
    }));
  }, [propinaTotal, propinaMetodo, reciboItems, profesionales]);

  const agregarServicio = (servicio: Servicio) => {
    const precio = typeof servicio.precio_min === 'string' ? parseFloat(servicio.precio_min) : servicio.precio_min;
    
    const nuevoItem: ReciboItem = {
      id: `servicio-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      tipo: 'servicio',
      servicioId: servicio.id,
      citaId: undefined,
      codigoReserva: undefined,
      descripcion: servicio.nombre,
      categoria: servicio.categoria_nombre,
      cantidad: 1,
      precioUnitario: precio,
      subtotal: precio,
      duracion: servicio.duracion,
      profesionalId: miProfesionalId || undefined,
      profesionalNombre: miProfesionalNombre || undefined,
      imagenUrl: servicio.imagen_url,
      productosAsociados: []
    };
    
    setReciboItems(prev => [...prev, nuevoItem]);
    setServiceSearchTerm('');
  };

  const agregarProducto = (producto: Producto) => {
    const precio = typeof producto.precio_venta === 'string' ? parseFloat(producto.precio_venta) : producto.precio_venta;
    
    const nuevoItem: ReciboItem = {
      id: `producto-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      tipo: 'producto',
      productoId: producto.id,
      descripcion: producto.nombre,
      categoria: producto.categoria_nombre,
      cantidad: 1,
      precioUnitario: precio,
      subtotal: precio,
      imagenUrl: producto.imagen_url,
      stockActual: producto.stock_actual,
      productosAsociados: []
    };
    
    setReciboItems(prev => [...prev, nuevoItem]);
    setProductSearchTerm('');
  };

  const actualizarCantidad = (itemId: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setReciboItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          cantidad: nuevaCantidad,
          subtotal: nuevaCantidad * item.precioUnitario
        };
      }
      return item;
    }));
  };

  const actualizarPrecio = (itemId: string, nuevoPrecio: number) => {
    if (nuevoPrecio < 0) return;
    setReciboItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          precioUnitario: nuevoPrecio,
          subtotal: item.cantidad * nuevoPrecio
        };
      }
      return item;
    }));
  };

  const removerItem = (itemId: string) => {
    setReciboItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleClienteSelect = (cliente: Cliente) => {
    setClienteNombre(cliente.nombre);
    setClienteTelefono(cliente.telefono);
    setClienteEmail(cliente.email);
    setClienteSeleccionadoId(cliente.esRegistrado ? cliente.userId || null : null);
    setShowClientModal(false);
  };

  const handleNuevoCliente = () => {
    setNuevoClienteData({ nombre: '', telefono: '', email: '' });
    setShowRegisterModal(true);
  };

  const guardandoClienteRef = useRef(false);
const [guardandoCliente, setGuardandoCliente] = useState(false);
const handleGuardarNuevoCliente = async () => {
  if (guardandoClienteRef.current) return;
  if (!nuevoClienteData.nombre.trim() || !nuevoClienteData.telefono.trim()) {
    alert('Nombre y teléfono son obligatorios');
    return;
  }
  guardandoClienteRef.current = true;
  setGuardandoCliente(true);
  try {
    const res = await fetch(`${apiUrl}/clientes/registrar/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(nuevoClienteData)
    });
    const data = await res.json();
    if (!res.ok || !data.usuario?.id) throw new Error(data.error || 'No se pudo registrar el cliente');
    const u = data.usuario;
    setClienteNombre([u.first_name, u.last_name].filter(Boolean).join(' '));
    setClienteTelefono(u.telefono || '');
    setClienteEmail(u.email || '');
    setClienteSeleccionadoId(u.id);
    setShowRegisterModal(false);
    setShowClientModal(false);
    alert(data.mensaje || 'Cliente registrado');
  } catch (err) {
    alert(err instanceof Error ? err.message : 'Error al registrar cliente');
  } finally {
    guardandoClienteRef.current = false;
    setGuardandoCliente(false);
  }
};

  const handleOpenProductosModal = (item: ReciboItem) => {
    setItemParaProductos(item);
    setProductoModalOpen(true);
  };

  const handleProductosSeleccionados = async (productos: ProductoSeleccionado[]) => {
    if (!itemParaProductos) return;
    
    const productosForm: CitaProductoForm[] = productos.map(p => ({
      productoId: p.productoId,
      productoNombre: p.productoNombre,
      productoMarca: p.productoMarca,
      cantidad: p.cantidad,
      precioUnitario: p.precioUnitario,
      subtotal: p.subtotal
    }));
    
    setReciboItems(prev => prev.map(item => 
      item.id === itemParaProductos.id 
        ? { ...item, productosAsociados: productosForm }
        : item
    ));
    
    setProductoModalOpen(false);
    setItemParaProductos(null);
  };

  const claveOperacion = () => {
    const usuario = JSON.parse(localStorage.getItem('admin_user') || '{}');
    if (!usuario.id) throw new Error('Usuario no identificado');
    return 'dzsalon_recibo_pendiente_' + usuario.id;
  };

  useEffect(() => {
    try {
      const guardado = sessionStorage.getItem(claveOperacion());
      if (guardado) {
        const datos = JSON.parse(guardado);
        operacionReciboRef.current = datos.id;
        solicitudPendienteRef.current = datos.recibo;
        propinaPendienteRef.current = datos.propina;
        setPendienteRecibo(Boolean(datos.recibo));
      }
    } catch (error) { console.error(error); }
  }, []);

  const handleCrearRecibo = async () => {
    if (creandoReciboRef.current) return;
    // ← ← ← VALIDACIÓN: Verificar sesión de caja ← ← ←
    if (!solicitudPendienteRef.current && !sesionActiva) {
      alert('⚠️ Debes abrir una sesión de caja antes de crear un recibo.');
      setActiveTab('caja');
      return;
    }

    if (!solicitudPendienteRef.current && reciboItems.length === 0) {
      alert('⚠️ Agrega al menos un servicio o producto');
      return;
    }
    if (!solicitudPendienteRef.current && !clienteNombre.trim()) {
      alert('⚠️ Ingresa el nombre del cliente');
      return;
    }

    try {
      creandoReciboRef.current = true;
      setCreandoRecibo(true);
      if (!operacionReciboRef.current) operacionReciboRef.current = crypto.randomUUID();
      const primerServicio = reciboItems.find(item => item.tipo === 'servicio');
      let horaFinBase = horaInicio;
      
      if (primerServicio && primerServicio.duracion) {
        const duracionMinutos = parseInt(primerServicio.duracion.replace(/\D/g, '')) || 60;
        horaFinBase = sumarMinutosHora(horaInicio, duracionMinutos);
      }

      const codigoReserva = 'DZ-' + Math.random().toString(36).substr(2, 6).toUpperCase();

      const itemsPayload = reciboItems.map((item) => {
        const baseItem = {
          tipo_item: item.tipo,
          descripcion: item.descripcion,
          cantidad: item.cantidad,
          precio_unitario: item.precioUnitario,
          subtotal: item.subtotal
        };

        if (item.tipo === 'servicio' && item.servicioId) {
          return { ...baseItem, servicio_id: item.servicioId, profesional: item.profesionalId || null };
        }

        if (item.tipo === 'servicio' && item.citaId) {
          return { ...baseItem, cita: item.citaId, servicio_id: item.servicioId || null, profesional: item.profesionalId || null };
        }

        if (item.tipo === 'producto' && item.productoId) {
          return { ...baseItem, producto: item.productoId };
        }

        return baseItem;
      });

      const payloadRecibo = {
        id_operacion: operacionReciboRef.current,
        tipo: 'venta',
        estado: 'borrador',
        subtotal: subtotal,
        descuento: 0,
        total: total,
        propina_total: propinaTotal,
        propina_distribuida: propinaTotal > 0 && propinaDistribucion.length > 0,
        propina_metodo_distribucion: propinaTotal > 0 ? propinaMetodo : null,
        metodo_pago: metodoPago,
        cliente_nombre: clienteNombre,
        cliente_telefono: clienteTelefono,
        cliente_email: clienteEmail,
        notas: notasCliente || '',
        fecha_cita: fechaCita,
        hora_inicio_cita: horaInicio,
        items_data: itemsPayload,
      };

      if (!solicitudPendienteRef.current) {
        const reciboOriginal = JSON.stringify(payloadRecibo);
        const propinaOriginal = propinaTotal > 0 && propinaDistribucion.length > 0 ? JSON.stringify({ monto_propina: propinaTotal, metodo: propinaMetodo, distribucion: propinaDistribucion.map(d => ({ profesional: d.profesionalId, monto: d.monto, porcentaje: d.porcentaje })) }) : null;
        sessionStorage.setItem(claveOperacion(), JSON.stringify({ id: operacionReciboRef.current, recibo: reciboOriginal, propina: propinaOriginal }));
        solicitudPendienteRef.current = reciboOriginal;
        propinaPendienteRef.current = propinaOriginal;
        setPendienteRecibo(true);
      }

      const resRecibo = await fetch(`${apiUrl}/caja/recibos/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        signal: AbortSignal.timeout(30000),
        body: solicitudPendienteRef.current
      });

      if (!resRecibo.ok) {
        if (resRecibo.status === 400) {
          sessionStorage.setItem(claveOperacion(), JSON.stringify({ id: operacionReciboRef.current, recibo: null, propina: null }));
          solicitudPendienteRef.current = null;
          propinaPendienteRef.current = null;
          setPendienteRecibo(false);
        }
        const errorText = await resRecibo.text();
        let errorData;
        try { errorData = JSON.parse(errorText); } catch { errorData = { detail: errorText.substring(0, 200) }; }
        throw new Error(errorData.detail || JSON.stringify(errorData));
      }

      const reciboCreado = await resRecibo.json();

      if (propinaPendienteRef.current && reciboCreado.estado === 'borrador') {
        const resPropina = await fetch(apiUrl + '/caja/recibos/' + reciboCreado.id + '/distribuir_propina/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
          signal: AbortSignal.timeout(30000),
          body: propinaPendienteRef.current
        });
        if (!resPropina.ok) throw new Error('Recibo creado. Falta confirmar la distribucion de propinas. Reintenta la misma operacion.');
      }

      /* Confirmacion exitosa omitida */;

      setActiveTab('caja');

      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('abrirReciboBorrador', {
          detail: { reciboId: reciboCreado.id }
        }));
      }, 150);

      setReciboItems([]);
      setPropinaTotal(0);
      setPropinaDistribucion([]);
      setClienteNombre('');
      setClienteTelefono('');
      setClienteEmail('');
      setClienteSeleccionadoId(null);
      setMetodoPago('efectivo');
      setFechaCita(getFechaLocal());
      setHoraInicio(getHoraLocal());
      setNotasCliente('');
      sessionStorage.removeItem(claveOperacion());
      solicitudPendienteRef.current = null;
      propinaPendienteRef.current = null;
      operacionReciboRef.current = null;
      setPendienteRecibo(false);

    } catch (err: any) {
      console.error('❌ [ProfesionalPage] Error creando recibo:', err);
      alert(`❌ Error: ${err.message}`);
    } finally {
      creandoReciboRef.current = false;
      setCreandoRecibo(false);
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setTimeout(() => { e.target.select(); }, 10);
  };

  const handlePropinaFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setTimeout(() => { e.target.select(); }, 10);
  };

  const handlePropinaBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value || value.trim() === '') setPropinaTotal(0);
  };

  const handlePropinaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') setPropinaTotal(0);
    else {
      const numValue = parseFloat(value);
      setPropinaTotal(isNaN(numValue) ? 0 : numValue);
    }
  };

  const handleCantidadFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setTimeout(() => { e.target.select(); }, 10);
  };

  const handlePrecioFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setTimeout(() => { e.target.select(); }, 10);
  };

  const handleCancelar = () => {
    if (creandoReciboRef.current) return;
    if (operacionReciboRef.current) {
      alert('Existe un recibo pendiente de confirmacion. Reintenta antes de cancelar.');
      return;
    }
    if (confirm('¿Estás seguro de cancelar? Se perderán todos los datos del recibo.')) {
      setReciboItems([]);
      setPropinaTotal(0);
      setPropinaDistribucion([]);
      setClienteNombre('');
      setClienteTelefono('');
      setClienteEmail('');
      setClienteSeleccionadoId(null);
      setMetodoPago('bold');
      setFechaCita(getFechaLocal());
      setHoraInicio(getHoraLocal());
      setNotasCliente('');
      setServiceSearchTerm('');
      setProductSearchTerm('');
      setCategoriaSeleccionada(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 -mx-4 -my-2">
      <style jsx global>{hideNumberSpinners}</style>
      
      {/* ========== HEADER CON TABS ========== */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-xl border-b border-gray-700">
        <div className="px-6">
          <div className="flex gap-0 overflow-x-auto">
            {(['ventas', 'mi-agenda', 'caja'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 font-semibold transition-all border-b-4 whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-gray-700 text-white border-blue-500'
                    : 'bg-transparent text-gray-400 border-transparent hover:bg-gray-800 hover:text-white'
                }`}
              >
                {tab === 'ventas' && '🛍️ Nueva Venta'}
                {tab === 'mi-agenda' && '📅 Mi Agenda'}
                {tab === 'caja' && '🏦 Caja'}
              </button>
            ))}
          
            <div className="p-4 ml-auto">
              <FullScreenButton variant="inline" size="sm" />
            </div>
          </div>
          {miProfesionalNombre && (
            <div className="mb-2 pt-2">
              <p className="text-xs text-blue-400">
                👨‍⚕️ Profesional: <span className="font-semibold">{miProfesionalNombre}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ========== CONTENIDO PRINCIPAL ========== */}
      <div className="p-4">
        
        {/* ← ← ← BANNER DE ADVERTENCIA: SIN SESIÓN DE CAJA ← ← ← */}
        {!loadingSesion && !sesionActiva && (
          <div className="bg-yellow-900/40 border border-yellow-700/50 text-yellow-200 px-4 py-3 rounded-lg mb-4 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-bold text-sm md:text-base">No hay sesión de caja abierta</p>
                <p className="text-xs md:text-sm text-yellow-200/80">Debes abrir una sesión de caja antes de crear recibos de venta.</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('caja')}
              className="bg-yellow-700 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Ir a Caja
            </button>
          </div>
        )}

        {/* TAB: VENTAS (Crear Recibo) */}
        {activeTab === 'ventas' && (
          <div className="grid grid-cols-12 gap-4 min-h-[calc(100vh-180px)]">
            
            {/* PANEL IZQUIERDO (70%) */}
            <div className="col-span-12 lg:col-span-7 xl:col-span-8 flex flex-col">
              
              {/* Buscadores */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="🔍 Buscar servicios o productos..."
                  value={serviceSearchTerm}
                  onChange={(e) => {
                    setServiceSearchTerm(e.target.value);
                    if (e.target.value.trim()) setCategoriaSeleccionada(null);
                  }}
                  className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Categorías (filtradas por profesional actual) */}
              {!serviceSearchTerm.trim() && !productSearchTerm.trim() && categoriaSeleccionada === null && (
                <div className="overflow-y-auto pr-2 bg-gray-900 max-h-[calc(100vh-280px)] mb-4">
                  <h3 className="text-sm font-semibold text-gray-300 mb-2 px-2">
                    📁 Categorías 
                    {miProfesionalNombre && (
                      <span className="text-xs text-blue-400 font-normal">
                        (servicios de {miProfesionalNombre})
                      </span>
                    )}
                  </h3>
                  <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-1.5">
                    {categoriasConConteo.map((categoria) => {
                      const categoriaImagenUrl = getImageUrl(categoria.imagen ?? null, categoria.imagen_url ?? null);
                      return (
                        <button
                          key={`categoria-${categoria.id}`}
                          onClick={() => setCategoriaSeleccionada(categoria.id)}
                          className="relative aspect-square rounded-md overflow-hidden hover:shadow-lg transition-all transform hover:scale-105 border border-gray-700 hover:border-blue-500"
                        >
                          <div className="absolute inset-0">
                            {categoriaImagenUrl ? (
                              <img src={categoriaImagenUrl} alt={categoria.nombre} className="w-full h-full object-cover" loading="lazy" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800">
                                <span className="text-xl">{categoria.icono || '📁'}</span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />
                            <div className="absolute inset-0 p-1 flex flex-col justify-end">
                              <h3 className="font-medium text-[12px] text-white mb-0.5 line-clamp-2 drop-shadow-lg leading-tight">{categoria.nombre}</h3>
                              <p className="text-[10px] text-gray-300 drop-shadow leading-none">{categoria.servicios_count} svc</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Servicios por categoría */}
              {categoriaSeleccionada !== null && !serviceSearchTerm.trim() && !productSearchTerm.trim() && (
                <>
                  <div className="flex items-center justify-between mb-4 px-2">
                    <button onClick={() => setCategoriaSeleccionada(null)} className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Regresar a categorías
                    </button>
                    <h3 className="text-sm font-semibold text-gray-300">📋 {categorias.find(c => c.id === categoriaSeleccionada)?.nombre}</h3>
                  </div>
                  <div className="overflow-y-auto pr-2 bg-gray-900 max-h-[calc(100vh-280px)]">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                      {serviciosPorCategoria.map((servicio) => (
                        <button
                          key={`servicio-${servicio.id}`}
                          onClick={() => agregarServicio(servicio)}
                          className="relative aspect-square rounded-xl overflow-hidden hover:shadow-2xl transition-all transform hover:scale-105 border-2 border-gray-700 hover:border-blue-500"
                        >
                          <div className="absolute inset-0">
                            {servicio.imagen_url ? (
                              <img src={servicio.imagen_url} alt={servicio.nombre} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-800"><span className="text-4xl">🔧</span></div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                            <div className="absolute inset-0 p-2 flex flex-col justify-end">
                              <h3 className="font-bold text-xs text-white mb-0.5 line-clamp-2 drop-shadow-lg">{servicio.nombre}</h3>
                              <p className="text-[10px] text-gray-300 mb-1 line-clamp-1 drop-shadow">{servicio.categoria_nombre}</p>
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-bold text-blue-400 drop-shadow">
                                  ${typeof servicio.precio_min === 'string' ? parseInt(servicio.precio_min).toLocaleString() : servicio.precio_min}
                                </p>
                                {servicio.duracion && <p className="text-[10px] text-gray-400 drop-shadow">⏱ {servicio.duracion}</p>}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                    {serviciosPorCategoria.length === 0 && (
                      <div className="text-center py-12 bg-gray-800 rounded-xl mt-4">
                        <p className="text-gray-400 text-lg">Esta categoría no tiene servicios disponibles</p>
                        <button onClick={() => setCategoriaSeleccionada(null)} className="mt-4 text-sm text-blue-400 hover:text-blue-300">← Regresar a categorías</button>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Búsqueda */}
              {(serviceSearchTerm.trim() || productSearchTerm.trim()) && (
                <div className="overflow-y-auto pr-2 bg-gray-900 max-h-[calc(100vh-280px)]">
                  <h3 className="text-sm font-semibold text-gray-300 mb-3 px-2">🔍 Resultados para "{serviceSearchTerm || productSearchTerm}"</h3>
                  {loadingBusqueda && (
                    <div className="flex items-center justify-center py-4 text-blue-400">
                      <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      Buscando...
                    </div>
                  )}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                    {serviceSearchTerm.trim() && serviciosFiltrados.map((servicio) => (
                      <button
                        key={`servicio-${servicio.id}`}
                        onClick={() => agregarServicio(servicio)}
                        className="relative aspect-square rounded-xl overflow-hidden hover:shadow-2xl transition-all transform hover:scale-105 border-2 border-gray-700 hover:border-blue-500"
                      >
                        <div className="absolute inset-0">
                          {servicio.imagen_url ? (
                            <img src={servicio.imagen_url} alt={servicio.nombre} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-800"><span className="text-4xl">🔧</span></div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                          <div className="absolute inset-0 p-2 flex flex-col justify-end">
                            <h3 className="font-bold text-xs text-white mb-0.5 line-clamp-2 drop-shadow-lg">{servicio.nombre}</h3>
                            <p className="text-[10px] text-gray-300 mb-1 line-clamp-1 drop-shadow">{servicio.categoria_nombre}</p>
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-bold text-blue-400 drop-shadow">
                                ${typeof servicio.precio_min === 'string' ? parseInt(servicio.precio_min).toLocaleString() : servicio.precio_min}
                              </p>
                              {servicio.duracion && <p className="text-[10px] text-gray-400 drop-shadow">⏱ {servicio.duracion}</p>}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                    {productosFiltrados.map((producto) => (
                      <button
                        key={`producto-${producto.id}`}
                        onClick={() => agregarProducto(producto)}
                        className="relative aspect-square rounded-xl overflow-hidden hover:shadow-2xl transition-all transform hover:scale-105 border-2 border-gray-700 hover:border-purple-500"
                      >
                        <div className="absolute inset-0">
                          {producto.imagen_url ? (
                            <img src={producto.imagen_url} alt={producto.nombre} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-800"><span className="text-4xl">📦</span></div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                          <div className="absolute inset-0 p-2 flex flex-col justify-end">
                            <h3 className="font-bold text-xs text-white mb-0.5 line-clamp-2 drop-shadow-lg">{producto.nombre}</h3>
                            <p className="text-[10px] text-gray-300 mb-1 line-clamp-1 drop-shadow">{producto.marca}</p>
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-bold text-purple-400 drop-shadow">
                                ${typeof producto.precio_venta === 'string' ? parseInt(producto.precio_venta).toLocaleString() : producto.precio_venta}
                              </p>
                              <p className={`text-[10px] drop-shadow ${producto.stock_actual > 0 ? 'text-green-400' : 'text-red-400'}`}>📦 {producto.stock_actual}</p>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {serviciosFiltrados.length === 0 && productosFiltrados.length === 0 && (serviceSearchTerm.trim() || productSearchTerm.trim()) && (
                    <div className="text-center py-12 bg-gray-800 rounded-xl mt-4">
                      <p className="text-gray-400 text-lg">No se encontraron resultados</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PANEL DERECHO (30%) */}
            <div className="col-span-12 lg:col-span-5 xl:col-span-4">
              <div className="bg-gray-800 rounded-xl shadow-2xl border-2 border-gray-700 sticky top-4 self-start max-h-[calc(100vh-100px)] flex flex-col">
                
                {/* Header */}
                <div className="p-4 border-b border-gray-700 flex-shrink-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap"><h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                    <span className="text-2xl">📝</span> Nueva Venta
                  </h2><BotonInstrucciones documentoId="citas" seccion="CITAS-05" /></div>
                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-gray-400 mb-1 flex items-center justify-between">
                      <span>👤 Cliente</span>
                      <button type="button" onClick={() => setShowClientModal(true)} className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Buscar
                      </button>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={clienteNombre}
                        onChange={(e) => setClienteNombre(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white text-sm focus:border-blue-500 focus:outline-none pr-8"
                        placeholder="Nombre del cliente"
                      />
                      {clienteSeleccionadoId && (
                        <button
                          onClick={() => { setClienteSeleccionadoId(null); setClienteNombre(''); setClienteTelefono(''); setClienteEmail(''); }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Datos adicionales */}
                  <div className="border border-gray-700 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setDatosAdicionalesOpen(!datosAdicionalesOpen)}
                      className="w-full px-3 py-2 bg-gray-700/50 hover:bg-gray-700 transition-colors flex items-center justify-between"
                    >
                      <span className="text-xs font-semibold text-gray-300">📋 Datos adicionales</span>
                      <svg className={`w-4 h-4 text-gray-400 transition-transform ${datosAdicionalesOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {datosAdicionalesOpen && (
                      <div className="px-3 py-2 bg-gray-800/50 space-y-2 border-t border-gray-700">
                        <input type="date" value={fechaCita} onChange={(e) => setFechaCita(e.target.value)} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-white text-xs" />
                        <input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-white text-xs" />
                        <textarea value={notasCliente} onChange={(e) => setNotasCliente(e.target.value)} placeholder="Notas adicionales..." rows={2} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded text-white text-xs resize-none" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Items del recibo */}
                <div className="flex-1 overflow-y-auto p-3">
                  <h3 className="text-sm font-semibold text-gray-300 mb-3 sticky top-0 bg-gray-800 py-1 z-10 flex items-center justify-between">
                    <span>📦 Items del Recibo ({reciboItems.length})</span>
                    {expandedItemId && (
                      <button onClick={() => setExpandedItemId(null)} className="text-[10px] text-gray-400 hover:text-gray-200 flex items-center gap-1" title="Colapsar todos">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                        Colapsar
                      </button>
                    )}
                  </h3>
                  
                  {reciboItems.length === 0 ? (
                    <p className="text-center text-gray-400 py-8 text-sm">Agrega servicios o productos de la izquierda</p>
                  ) : (
                    <div className="space-y-1.5">
                      {reciboItems.map((item) => (
                        <div 
                          key={item.id} 
                          className={`rounded-lg overflow-hidden border transition-all duration-200 ${
                            item.tipo === 'servicio' && !item.profesionalNombre
                              ? 'border-red-500/50 bg-gray-900 cursor-pointer hover:border-red-500'
                              : 'border-gray-700 bg-gray-900 hover:border-gray-600'
                          } ${item.tipo === 'servicio' ? 'cursor-pointer' : ''}`}
                          onClick={() => {
                            if (item.tipo === 'servicio') {
                              setItemParaProfesional(item);
                              setShowProfessionalModal(true);
                            }
                          }}
                        >
                          <div className="flex items-center gap-2 p-2.5 select-none">
                            <div className="flex-shrink-0 w-8 h-8 rounded overflow-hidden bg-gray-800 flex items-center justify-center">
                              {item.imagenUrl ? (
                                <img src={item.imagenUrl} alt={item.descripcion} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-sm">{item.tipo === 'servicio' ? '🔧' : '📦'}</span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-white text-sm truncate leading-tight">{item.descripcion}</p>
                              {item.categoria && (
                                <p className="text-[10px] text-gray-500 truncate">{item.categoria}</p>
                              )}
                            </div>

                            <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="number"
                                min="1"
                                max="99"
                                value={item.cantidad}
                                onFocus={handleCantidadFocus}
                                onChange={(e) => actualizarCantidad(item.id, parseInt(e.target.value) || 1)}
                                className="w-12 bg-gray-800 border border-gray-700 rounded py-1 text-white text-xs text-center font-semibold focus:border-blue-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                title="Cantidad"
                              />
                            </div>

                            {item.tipo === 'servicio' && (
                              <div className="flex-shrink-0">
                                {item.profesionalNombre ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-900/40 border border-blue-600 rounded text-[10px] text-blue-300 font-medium whitespace-nowrap">
                                    <span>👨</span>
                                    <span className="truncate max-w-20">{item.profesionalNombre}</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-900/40 border border-red-600 rounded text-[10px] text-red-300 font-medium whitespace-nowrap animate-pulse">
                                    <span>⚠️</span>
                                    <span>Asignar</span>
                                  </span>
                                )}
                              </div>
                            )}

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removerItem(item.id);
                              }}
                              className="flex-shrink-0 text-red-400 hover:text-red-300 hover:bg-red-900/30 p-1 rounded transition-colors"
                              title="Eliminar item"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Acciones */}
                {pendienteRecibo && <div className='p-3 bg-amber-900 text-amber-100 text-sm'>Existe un recibo pendiente. Pulsa Reintentar para recuperar la solicitud original. Los cambios del formulario no se aplicaran a esta operacion.</div>}
                <div className="p-3 border-t border-gray-700 flex-shrink-0 flex gap-2">
                  <button onClick={handleCancelar} disabled={creandoRecibo} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors text-sm">❌ Cancelar</button>
                  <button
                    onClick={handleCrearRecibo} 
                    disabled={creandoRecibo || (!pendienteRecibo && (reciboItems.length === 0 || !sesionActiva))}
                    className={`flex-1 py-2.5 rounded-lg font-semibold transition-colors text-sm flex items-center justify-center gap-2 ${
                      !sesionActiva 
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                        : reciboItems.length === 0 
                          ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                          : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                    title={!sesionActiva ? "Abre una sesión de caja primero" : ""}
                  >
                    {!sesionActiva ? (
                      <>
                        <span>🔒</span>
                        <span>Abre Caja Primero</span>
                      </>
                    ) : (
                      <>
                        <span>✅</span>
                        <span>{creandoRecibo ? 'Procesando...' : pendienteRecibo ? 'Reintentar' : 'Confirmar'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: MI AGENDA */}
        {activeTab === 'mi-agenda' && (
          <div className="bg-gray-800 rounded-xl shadow-2xl p-6 border-2 border-gray-700">
            <MiAgendaTab />
          </div>
        )}

        {/* TAB: CAJA */}
        {activeTab === 'caja' && (
          <div className="bg-gray-800 rounded-xl shadow-2xl p-4 lg:p-6 border-2 border-gray-700">
            <ProfesionalCajaPage />
          </div>
        )}
      </div>

      {/* ← ← ← MODALES ← ← ← */}
      {showClientModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setShowClientModal(false)}>
          <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden border-2 border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-lg font-bold text-white">👥 Seleccionar Cliente</h3>
              <button onClick={() => setShowClientModal(false)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 border-b border-gray-700">
              <input
                type="text"
                placeholder="🔍 Buscar por nombre, teléfono o email..."
                value={clienteSearchTerm}
                onChange={(e) => setClienteSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                autoFocus
              />
            </div>
            <div className="overflow-y-auto max-h-96 p-2">
              <button onClick={handleNuevoCliente} className="w-full p-4 mb-2 bg-green-900/50 border-2 border-green-700 rounded-xl text-left hover:bg-green-800/50 transition-colors flex items-center gap-3">
                <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-white">➕ Nuevo Cliente</p>
                  <p className="text-xs text-gray-400">Registrar cliente nuevo</p>
                </div>
              </button>
              {clientesFiltrados.map((cliente) => (
                <button
                  key={`${cliente.esRegistrado ? 'reg' : 'no'}-${cliente.id}`}
                  onClick={() => handleClienteSelect(cliente)}
                  className="w-full p-4 mb-2 bg-gray-900 border border-gray-700 rounded-xl text-left hover:bg-gray-700 hover:border-blue-500 transition-all flex items-center gap-3"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${cliente.esRegistrado ? 'bg-blue-900' : 'bg-gray-700'}`}>
                    {cliente.nombre.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{cliente.nombre} {cliente.esRegistrado && cliente.userId && `(${cliente.userId})`}</p>
                    <p className="text-xs text-gray-400 truncate">{cliente.telefono || 'Sin teléfono'}</p>
                    {cliente.email && <p className="text-xs text-gray-500 truncate">{cliente.email}</p>}
                  </div>
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setShowRegisterModal(false)}>
          <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-lg font-bold text-white">➕ Nuevo Cliente</h3>
              <button onClick={() => setShowRegisterModal(false)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nombre completo *</label>
                <input type="text" value={nuevoClienteData.nombre} onChange={(e) => setNuevoClienteData(prev => ({ ...prev, nombre: e.target.value }))} className="w-full px-3 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none" placeholder="Ej: Juan Pérez" autoFocus />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Teléfono *</label>
                <input type="tel" value={nuevoClienteData.telefono} onChange={(e) => setNuevoClienteData(prev => ({ ...prev, telefono: e.target.value }))} className="w-full px-3 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none" placeholder="Ej: 300 123 4567" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Email (opcional)</label>
                <input type="email" value={nuevoClienteData.email} onChange={(e) => setNuevoClienteData(prev => ({ ...prev, email: e.target.value }))} className="w-full px-3 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none" placeholder="Ej: cliente@email.com" />
              </div>
            </div>
            <div className="p-4 border-t border-gray-700 flex gap-3">
              <button onClick={() => setShowRegisterModal(false)} className="flex-1 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors">Cancelar</button>
              <button onClick={handleGuardarNuevoCliente} disabled={guardandoCliente} className="flex-1 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors">✅ Agregar</button>
            </div>
          </div>
        </div>
      )}

      {showProfessionalModal && (
        <ProfessionalModal
          isOpen={showProfessionalModal}
          onClose={() => { setShowProfessionalModal(false); setItemParaProfesional(null); }}
          onSelect={(profesional) => {
            if (itemParaProfesional) {
              setReciboItems(prev => prev.map(item =>
                item.id === itemParaProfesional.id
                  ? { ...item, profesionalId: profesional.id, profesionalNombre: profesional.nombre }
                  : item
              ));
            }
            setShowProfessionalModal(false);
            setItemParaProfesional(null);
          }}
          servicioId={itemParaProfesional?.servicioId || null}
          profesionalSeleccionadoId={itemParaProfesional?.profesionalId || null}
        />
      )}

      {showPaymentMethodModal && (
        <PaymentMethodModal
          isOpen={showPaymentMethodModal}
          onClose={() => setShowPaymentMethodModal(false)}
          onSelect={(metodo) => {
            setMetodoPago(metodo.banco.toLowerCase());
            setMetodoPagoSeleccionadoId(typeof metodo.id === 'number' ? metodo.id : parseInt(metodo.id as string) || null);
            setShowPaymentMethodModal(false);
          }}
          metodoSeleccionadoId={metodoPagoSeleccionadoId}
        />
      )}

      {modalHorarioSemanaOpen && profesionalParaHorario && (
        <HorarioSemanalModal
          isOpen={modalHorarioSemanaOpen}
          onClose={() => { setModalHorarioSemanaOpen(false); setProfesionalParaHorario(null); }}
          profesional={{
            id: profesionalParaHorario.id,
            nombre: profesionalParaHorario.nombre,
            especialidad: profesionalParaHorario.especialidad || '',
            activo: profesionalParaHorario.activo !== false,
            foto_url: profesionalParaHorario.foto_url || null,
          }}
        />
      )}

      {productoModalOpen && itemParaProductos && (
        <ProductoModal
          isOpen={productoModalOpen}
          onClose={() => { setProductoModalOpen(false); setItemParaProductos(null); }}
          onSelect={handleProductosSeleccionados}
          apiUrl={apiUrl}
          token={token || undefined}
          productosExistentes={itemParaProductos.productosAsociados.map(p => ({
            productoId: p.productoId,
            productoNombre: p.productoNombre,
            productoMarca: p.productoMarca,
            cantidad: p.cantidad,
            precioUnitario: p.precioUnitario,
            precioBase: p.precioUnitario,
            subtotal: p.subtotal,
            stockDisponible: 999
          }))}
        />
      )}
    </div>
  );
}