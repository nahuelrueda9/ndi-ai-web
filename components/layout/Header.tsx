"use client";

import type { ComponentType } from "react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  CircleAlert,
  LogOut,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { useTheme } from "@/components/theme/ThemeProvider";
import { auth, db } from "@/lib/firebase";
import { textoConFechasLegibles } from "@/lib/formatoFechaTurno";

const EMPRESA_EDDU_ID = "GDZmf3NX15fIDLfEidZl";

/*
 * iOS solo deja sonar audio si el AudioContext se creó o reanudó durante
 * un toque del usuario. Creamos UNO solo y lo desbloqueamos con el primer toque;
 * después ya puede sonar cuando llega una notificación por onSnapshot.
 */
let audioContextCompartido: AudioContext | null = null;

function obtenerAudioContext() {
  if (typeof window === "undefined") return null;
  if (audioContextCompartido) return audioContextCompartido;

  const AudioContextClass =
    window.AudioContext ||
    (
      window as typeof window & {
        webkitAudioContext?: typeof AudioContext;
      }
    ).webkitAudioContext;

  if (!AudioContextClass) return null;
  audioContextCompartido = new AudioContextClass();
  return audioContextCompartido;
}

function desbloquearAudio() {
  const contexto = obtenerAudioContext();
  if (!contexto) return;
  if (contexto.state === "suspended") {
    void contexto.resume().catch(() => undefined);
  }
  // Un sonido mudo de 1 muestra termina de "habilitar" el audio en Safari
  try {
    const buffer = contexto.createBuffer(1, 1, 22050);
    const fuente = contexto.createBufferSource();
    fuente.buffer = buffer;
    fuente.connect(contexto.destination);
    fuente.start(0);
  } catch {
    // ignorar
  }
}

function esIOS() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function tienePushVinculado(empresaId: string) {
  try {
    return Boolean(window.localStorage.getItem(`ndi_push_token_${empresaId}`));
  } catch {
    return false;
  }
}
const DIAS_ANTIGUEDAD_LIMPIEZA = 7;

type RolEmpresa =
  | "propietario"
  | "administrador"
  | "supervisor"
  | "operador";

interface Empresa {
  id: string;
  nombre: string;
  rol: RolEmpresa;
}

interface Membresia {
  uid?: string;
  rol?: Exclude<
    RolEmpresa,
    "propietario"
  >;
  estado?: "activo" | "inactivo";
}

type TipoNotificacion =
  | "mensaje"
  | "humano"
  | "lead"
  | "plan"
  | "sistema";

interface Notificacion {
  id: string;
  empresaId: string;
  empresaNombre: string;
  tipo?: TipoNotificacion;
  titulo?: string;
  descripcion?: string;
  leida?: boolean;
  chatId?: string;
  visitanteId?: string;
  url?: string;
  fechaTurno?: string;
  fecha?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

interface ToastNotification {
  id: string;
  empresaId: string;
  empresaNombre: string;
  titulo: string;
  mensaje: string;
  url?: string;
  chatId?: string;
  fechaTurno?: string;
}

function extraerFechaDeNotificacion(item: {
  descripcion?: string;
  fechaTurno?: string;
  fecha?: string;
}): string | null {
  const directa = item.fechaTurno || item.fecha;
  if (directa && /^\d{4}-\d{2}-\d{2}$/.test(directa)) {
    return directa;
  }

  if (!item.descripcion) return null;
  const coincidencia = item.descripcion.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  return coincidencia ? coincidencia[1] : null;
}

const NOMBRE_ROL: Record<
  RolEmpresa,
  string
> = {
  propietario: "Propietario",
  administrador: "Administrador",
  supervisor: "Supervisor",
  operador: "Operador",
};

const OPCIONES_TEMA = [
  {
    valor: "system",
    nombre: "Sistema",
    descripcion: "Seguir el dispositivo",
    icono: Monitor,
  },
  {
    valor: "light",
    nombre: "Claro",
    descripcion: "Modo claro",
    icono: Sun,
  },
  {
    valor: "dark",
    nombre: "Oscuro",
    descripcion: "Modo noche",
    icono: Moon,
  },
] as const;

type Tema = (typeof OPCIONES_TEMA)[number]["valor"];

export default function Header() {
  const params = useParams();
  const { theme, setTheme } = useTheme();

  const [temaAbierto, setTemaAbierto] = useState(false);

  const parametroEmpresa = params.id ?? params.empresaId;

  const empresaActualId = Array.isArray(parametroEmpresa)
    ? parametroEmpresa[0]
    : (parametroEmpresa as string | undefined);

  const esEdduActual = empresaActualId === EMPRESA_EDDU_ID;

  const [user, setUser] = useState<User | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const empresasPropiasRef = useRef<Record<string, Empresa>>({});
  const empresasCompartidasRef = useRef<Record<string, Empresa>>({});
  const notificacionesPorEmpresaRef = useRef<Record<string, Notificacion[]>>({});
  const unsubscribesRef = useRef<Record<string, () => void>>({});
  const empresasInicializadasRef = useRef<Set<string>>(new Set());
  const notificacionesConocidasRef = useRef<Set<string>>(new Set());
  const limpiezaViejasEjecutadaRef = useRef<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setEmpresas([]);
      setNotificaciones([]);
      empresasPropiasRef.current = {};
      empresasCompartidasRef.current = {};
      return;
    }

    const usuarioSeguro = user;
    let activo = true;
    let numeroCargaMembresias = 0;

    function combinarNotificaciones() {
      const entradas = Object.entries(notificacionesPorEmpresaRef.current);
      const filtradas = empresaActualId
        ? entradas
            .filter(([idEmpresa]) => idEmpresa === empresaActualId)
            .flatMap(([, items]) => items)
        : entradas.flatMap(([, items]) => items);

      filtradas.sort((a, b) => {
        const fechaA = a.createdAt?.toMillis() || a.updatedAt?.toMillis() || 0;
        const fechaB = b.createdAt?.toMillis() || b.updatedAt?.toMillis() || 0;
        return fechaB - fechaA;
      });

      setNotificaciones(filtradas);
    }

    function actualizarSuscripciones(listaEmpresas: Empresa[]) {
      const empresasObjetivo = empresaActualId
        ? listaEmpresas.filter((empresa) => empresa.id === empresaActualId)
        : listaEmpresas;

      const idsActuales = new Set(empresasObjetivo.map((empresa) => empresa.id));

      Object.entries(unsubscribesRef.current).forEach(([empresaId, unsubscribe]) => {
        if (idsActuales.has(empresaId)) {
          return;
        }

        unsubscribe();
        delete unsubscribesRef.current[empresaId];
        delete notificacionesPorEmpresaRef.current[empresaId];
        empresasInicializadasRef.current.delete(empresaId);
      });

      empresasObjetivo.forEach((empresa) => {
        if (unsubscribesRef.current[empresa.id]) {
          return;
        }

        const notificacionesQuery = query(
          collection(db, "companies", empresa.id, "notifications"),
          orderBy("createdAt", "desc")
        );

        unsubscribesRef.current[empresa.id] = onSnapshot(
          notificacionesQuery,
          (snapshot) => {
            const nuevasNotificaciones = snapshot.docs.map((documento) => {
              const data = documento.data() as Omit<
                Notificacion,
                "id" | "empresaId" | "empresaNombre"
              >;

              return {
                id: documento.id,
                empresaId: empresa.id,
                empresaNombre: empresa.nombre,
                ...data,
              };
            });

            const esPrimeraCarga = !empresasInicializadasRef.current.has(empresa.id);

            nuevasNotificaciones.forEach((notificacion) => {
              const clave = `${notificacion.empresaId}-${notificacion.id}`;

              if (!esPrimeraCarga && !notificacionesConocidasRef.current.has(clave)) {
                mostrarNuevaNotificacion(notificacion);
              }

              notificacionesConocidasRef.current.add(clave);
            });

            empresasInicializadasRef.current.add(empresa.id);
            notificacionesPorEmpresaRef.current[empresa.id] = nuevasNotificaciones;
            combinarNotificaciones();
          },
          (error) => {
            const codigo =
              typeof error === "object" && error !== null && "code" in error
                ? String((error as { code?: unknown }).code || "")
                : "";

            if (codigo === "permission-denied" || codigo === "not-found") {
              delete unsubscribesRef.current[empresa.id];
              delete notificacionesPorEmpresaRef.current[empresa.id];
              empresasInicializadasRef.current.delete(empresa.id);

              Array.from(notificacionesConocidasRef.current).forEach((clave) => {
                if (clave.startsWith(`${empresa.id}-`)) {
                  notificacionesConocidasRef.current.delete(clave);
                }
              });

              setToast((toastActual) =>
                toastActual?.empresaId === empresa.id ? null : toastActual
              );

              combinarNotificaciones();
              return;
            }

            console.error(`Error al escuchar notificaciones de ${empresa.nombre}:`, error);
          }
        );
      });

      if (empresasObjetivo.length === 0) {
        setNotificaciones([]);
      } else {
        combinarNotificaciones();
      }
    }

    function sincronizarEmpresas() {
      const mapa = new Map<string, Empresa>();

      Object.values(empresasPropiasRef.current).forEach((empresa) => {
        mapa.set(empresa.id, empresa);
      });

      Object.values(empresasCompartidasRef.current).forEach((empresa) => {
        if (!mapa.has(empresa.id)) {
          mapa.set(empresa.id, empresa);
        }
      });

      const lista = Array.from(mapa.values());
      setEmpresas(lista);
      actualizarSuscripciones(lista);
    }

    const empresasQuery = query(
      collection(db, "companies"),
      where("userId", "==", usuarioSeguro.uid),
      orderBy("createdAt", "desc")
    );

    const membresiasQuery = query(
      collectionGroup(db, "members"),
      where("uid", "==", usuarioSeguro.uid),
      where("estado", "==", "activo")
    );

    const unsubscribeEmpresas = onSnapshot(
      empresasQuery,
      (snapshot) => {
        if (!activo) return;

        const propias: Record<string, Empresa> = {};
        snapshot.docs.forEach((documento) => {
          const data = documento.data() as { nombre?: string };
          propias[documento.id] = {
            id: documento.id,
            nombre: data.nombre || "Empresa",
            rol: "propietario",
          };
        });

        empresasPropiasRef.current = propias;
        sincronizarEmpresas();
      },
      (error) => {
        console.error("Error al cargar empresas propias en el header:", error);
      }
    );

    const unsubscribeMembresias = onSnapshot(
      membresiasQuery,
      async (snapshot) => {
        const cargaActual = ++numeroCargaMembresias;

        try {
          const resultados = await Promise.all(
            snapshot.docs.map(async (documento): Promise<Empresa | null> => {
              const empresaReferencia = documento.ref.parent.parent;
              if (!empresaReferencia) return null;

              const membresia = documento.data() as Membresia;
              const empresaSnapshot = await getDoc(empresaReferencia);

              if (!empresaSnapshot.exists()) return null;

              const empresa = empresaSnapshot.data() as { nombre?: string };

              return {
                id: empresaReferencia.id,
                nombre: empresa.nombre || "Empresa",
                rol: membresia.rol || "operador",
              };
            })
          );

          if (!activo || cargaActual !== numeroCargaMembresias) {
            return;
          }

          const compartidas: Record<string, Empresa> = {};
          resultados.forEach((empresa) => {
            if (empresa) {
              compartidas[empresa.id] = empresa;
            }
          });

          empresasCompartidasRef.current = compartidas;
          sincronizarEmpresas();
        } catch (error) {
          console.error("Error al cargar empresas compartidas en el header:", error);
        }
      },
      (error) => {
        console.error("Error al cargar membresías en el header:", error);
      }
    );

    return () => {
      activo = false;
      unsubscribeEmpresas();
      unsubscribeMembresias();

      Object.values(unsubscribesRef.current).forEach((unsubscribe) => unsubscribe());
      unsubscribesRef.current = {};
      notificacionesPorEmpresaRef.current = {};
      empresasInicializadasRef.current.clear();
      notificacionesConocidasRef.current.clear();
      empresasPropiasRef.current = {};
      empresasCompartidasRef.current = {};
    };
  }, [user, empresaActualId]);

  // Limpieza automática de notificaciones viejas (> 7 días) solo para Eddu Barber
  useEffect(() => {
    if (!user || !esEdduActual) return;
    if (limpiezaViejasEjecutadaRef.current === EMPRESA_EDDU_ID) return;
    limpiezaViejasEjecutadaRef.current = EMPRESA_EDDU_ID;

    async function bo() {
      try {
        const limite = Timestamp.fromDate(
          new Date(Date.now() - DIAS_ANTIGUEDAD_LIMPIEZA * 24 * 60 * 60 * 1000)
        );
        const viejasQuery = query(
          collection(db, "companies", EMPRESA_EDDU_ID, "notifications"),
          where("createdAt", "<", limite)
        );
        const snapshot = await getDocs(viejasQuery);
        if (snapshot.empty) return;

        const batch = writeBatch(db);
        snapshot.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      } catch (err) {
        console.error("Error al eliminar notificaciones viejas:", err);
      }
    }

    void bo();
  }, [user, esEdduActual]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Desbloquea el sonido de las notificaciones con el primer toque/clic (necesario en iPhone)
  useEffect(() => {
    const eventos: Array<keyof WindowEventMap> = ["touchend", "pointerdown", "keydown"];
    const alInteractuar = () => {
      desbloquearAudio();
      eventos.forEach((evento) => window.removeEventListener(evento, alInteractuar));
    };
    eventos.forEach((evento) =>
      window.addEventListener(evento, alInteractuar, { passive: true })
    );

    // Al volver a la app, Safari suele suspender el audio otra vez
    const alVolver = () => {
      if (document.visibilityState === "visible" && audioContextCompartido?.state === "suspended") {
        void audioContextCompartido.resume().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", alVolver);

    return () => {
      eventos.forEach((evento) => window.removeEventListener(evento, alInteractuar));
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, []);

  const notificacionesNoLeidas = useMemo(
    () => notificaciones.filter((notificacion) => !notificacion.leida),
    [notificaciones]
  );

  const notificacionesRecientes = notificaciones.slice(0, 6);

  const empresaActual = useMemo(
    () => empresas.find((empresa) => empresa.id === empresaActualId),
    [empresaActualId, empresas]
  );

  const rolActual = empresaActual?.rol;
  const opcionTemaActual =
    OPCIONES_TEMA.find((opcion) => opcion.valor === theme) ?? OPCIONES_TEMA[0];
  const IconoTemaActual = opcionTemaActual.icono;

  const tituloPanel =
    rolActual === "operador"
      ? "Panel de operador"
      : rolActual === "supervisor"
      ? "Panel de supervisión"
      : "Panel de administración";

  const nombreUsuario =
    user?.displayName || user?.email?.split("@")[0] || "Usuario";
  const emailUsuario = user?.email || "";

  const nombreWorkspace =
    empresaActual?.nombre ||
    (empresas.length === 1 ? empresas[0]?.nombre : "Negocio");

  const etiquetaRol = rolActual
    ? NOMBRE_ROL[rolActual]
    : empresas.length > 0
    ? `${empresas.length} empresa${empresas.length === 1 ? "" : "s"}`
    : "Usuario";

  const inicialUsuario =
    nombreUsuario.trim().charAt(0).toUpperCase() || "U";

  function mostrarNuevaNotificacion(notificacion: Notificacion) {
    reproducirSonido();

    const fechaTurno = extraerFechaDeNotificacion(notificacion) ?? undefined;

    const nuevaNotificacion: ToastNotification = {
      id: `${notificacion.empresaId}-${notificacion.id}`,
      empresaId: notificacion.empresaId,
      empresaNombre: notificacion.empresaNombre,
      titulo: notificacion.titulo || "Nueva notificación",
      mensaje: notificacion.descripcion
        ? textoConFechasLegibles(notificacion.descripcion)
        : "Se registró una nueva actividad.",
      url: notificacion.url,
      chatId: notificacion.chatId,
      fechaTurno,
    };

    setToast(nuevaNotificacion);

    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 5000);

    // Con la pestaña oculta mostramos una alerta del sistema, salvo que este
    // dispositivo ya tenga push vinculado (el push ya la muestra y saldría doble).
    if (
      "Notification" in window &&
      Notification.permission === "granted" &&
      document.hidden &&
      !tienePushVinculado(notificacion.empresaId)
    ) {
      const titulo = nuevaNotificacion.titulo;
      const opciones: NotificationOptions = {
        body: `${notificacion.empresaNombre}: ${nuevaNotificacion.mensaje}`,
        tag: nuevaNotificacion.id,
        data: { url: notificacion.url || `/empresas/${notificacion.empresaId}` },
      };

      try {
        const navegador = new Notification(titulo, opciones);
        navegador.onclick = () => {
          window.focus();
          abrirRutaNotificacion({
            empresaId: notificacion.empresaId,
            url: notificacion.url,
            chatId: notificacion.chatId,
            fechaTurno,
          });
        };
      } catch {
        // iOS y Android no permiten `new Notification()`: se usa el service worker
        void navigator.serviceWorker?.ready
          .then((registro) => registro.showNotification(titulo, opciones))
          .catch(() => undefined);
      }
    }
  }

  function reproducirSonido() {
    try {
      const audioContext = obtenerAudioContext();
      if (!audioContext) return;

      if (audioContext.state === "suspended") {
        void audioContext.resume().catch(() => undefined);
      }

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(720, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        940,
        audioContext.currentTime + 0.14
      );

      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.22);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.23);
    } catch (error) {
      console.error("No se pudo reproducir el sonido:", error);
    }
  }

  async function marcarComoLeida(notificacion: Notificacion) {
    try {
      if (!notificacion.leida) {
        await updateDoc(
          doc(
            db,
            "companies",
            notificacion.empresaId,
            "notifications",
            notificacion.id
          ),
          {
            leida: true,
            leidaAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
      }

      setMenuAbierto(false);
      abrirRutaNotificacion({
        empresaId: notificacion.empresaId,
        url: notificacion.url,
        chatId: notificacion.chatId,
        descripcion: notificacion.descripcion,
        fechaTurno: notificacion.fechaTurno,
        fecha: notificacion.fecha,
      });
    } catch (error) {
      console.error("No se pudo marcar la notificación:", error);
    }
  }

  async function marcarTodoComoLeido() {
    if (notificacionesNoLeidas.length === 0 || procesando || eliminando) {
      return;
    }

    setProcesando(true);

    try {
      const bloques: Notificacion[][] = [];

      for (let indice = 0; indice < notificacionesNoLeidas.length; indice += 400) {
        bloques.push(notificacionesNoLeidas.slice(indice, indice + 400));
      }

      for (const bloque of bloques) {
        const batch = writeBatch(db);

        bloque.forEach((notificacion) => {
          const referencia = doc(
            db,
            "companies",
            notificacion.empresaId,
            "notifications",
            notificacion.id
          );

          batch.update(referencia, {
            leida: true,
            leidaAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });

        await batch.commit();
      }
    } catch (error) {
      console.error("No se pudieron marcar las notificaciones:", error);
    } finally {
      setProcesando(false);
    }
  }

  async function eliminarNotificacionesEddu() {
    if (!esEdduActual || notificaciones.length === 0 || eliminando || procesando) {
      return;
    }

    setEliminando(true);

    try {
      const notifRef = collection(db, "companies", EMPRESA_EDDU_ID, "notifications");
      const snapshot = await getDocs(notifRef);

      if (!snapshot.empty) {
        const batch = writeBatch(db);
        snapshot.docs.forEach((documento) => batch.delete(documento.ref));
        await batch.commit();
      }
    } catch (error) {
      console.error("No se pudieron eliminar las notificaciones:", error);
    } finally {
      setEliminando(false);
    }
  }

  async function solicitarPermisoNotificaciones() {
    if (!("Notification" in window)) return;
    // En iPhone el permiso se pide solo desde "Vincular este celular".
    // Si se pidiera acá y el usuario toca "No permitir", iOS no vuelve a preguntar.
    if (esIOS()) return;
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }

  function abrirMenu() {
    const nuevoEstado = !menuAbierto;
    setMenuAbierto(nuevoEstado);
    setTemaAbierto(false);
    setPerfilAbierto(false);
    void solicitarPermisoNotificaciones();

    if (nuevoEstado && notificacionesNoLeidas.length > 0) {
      void marcarTodoComoLeido();
    }
  }

  function abrirMenuTema() {
    setTemaAbierto((estadoActual) => !estadoActual);
    setMenuAbierto(false);
    setPerfilAbierto(false);
  }

  function abrirMenuPerfil() {
    setPerfilAbierto((estadoActual) => !estadoActual);
    setTemaAbierto(false);
    setMenuAbierto(false);
  }

  function seleccionarTema(nuevoTema: Tema) {
    setTheme(nuevoTema);
    setTemaAbierto(false);
  }

  function abrirRutaNotificacion({
    empresaId,
    url,
    chatId,
    descripcion,
    fechaTurno,
    fecha,
  }: {
    empresaId: string;
    url?: string;
    chatId?: string;
    descripcion?: string;
    fechaTurno?: string;
    fecha?: string;
  }) {
    const fechaExtraida = extraerFechaDeNotificacion({
      descripcion,
      fechaTurno,
      fecha,
    });

    if (fechaExtraida) {
      window.location.href = `/empresas/${empresaId}/agenda?fecha=${fechaExtraida}`;
      return;
    }

    if (url) {
      window.location.href = url;
      return;
    }

    if (chatId) {
      window.location.href = `/empresas/${empresaId}/conversaciones/${chatId}`;
      return;
    }

    window.location.href = `/empresas/${empresaId}/notificaciones`;
  }

  async function cerrarSesion() {
    try {
      await signOut(auth);
      window.location.href = "/login";
    } catch (error) {
      console.error("No se pudo cerrar la sesión:", error);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white px-4 dark:border-zinc-800/80 dark:bg-zinc-950 md:bg-white/80 md:backdrop-blur-xl md:dark:bg-zinc-950/80 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
        <div className="flex h-[72px] w-full items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/empresas"
              className="flex items-center gap-3 transition-opacity hover:opacity-90"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center">
                <Image
                  src="/logo-ndi.png"
                  alt="Logo NDI"
                  width={28}
                  height={28}
                  className="h-full w-full object-contain"
                  priority
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    NDI AI
                  </p>
                  <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 sm:inline-flex">
                    Workspace
                  </span>
                </div>

                <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-zinc-500">
                  <span className="max-w-[150px] truncate font-bold text-zinc-900 dark:text-white sm:max-w-[240px]">
                    {nombreWorkspace}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className="hidden truncate sm:inline">
                    {tituloPanel}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* TEMA */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Tema: ${opcionTemaActual.nombre}`}
                title={`Tema: ${opcionTemaActual.nombre}`}
                onClick={abrirMenuTema}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <IconoTemaActual className="h-[18px] w-[18px]" />
              </button>

              {temaAbierto && (
                <>
                  <button
                    type="button"
                    aria-label="Cerrar selector de tema"
                    onClick={() => setTemaAbierto(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl shadow-black/10 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/50">
                    <div className="px-3 pb-2 pt-2">
                      <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                        Apariencia
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Elegí cómo querés ver NDI AI.
                      </p>
                    </div>

                    <div className="space-y-1">
                      {OPCIONES_TEMA.map(
                        ({
                          valor,
                          nombre,
                          descripcion,
                          icono: Icono,
                        }) => {
                          const seleccionado = theme === valor;

                          return (
                            <button
                              key={valor}
                              type="button"
                              onClick={() => seleccionarTema(valor)}
                              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                                seleccionado
                                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                  : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                              }`}
                            >
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                  seleccionado
                                    ? "bg-blue-500/10"
                                    : "bg-zinc-100 dark:bg-zinc-900"
                                }`}
                              >
                                <Icono className="h-4 w-4" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">
                                  {nombre}
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                  {descripcion}
                                </p>
                              </div>

                              {seleccionado && (
                                <span className="h-2 w-2 rounded-full bg-blue-500" />
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* NOTIFICACIONES */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notificaciones"
                onClick={abrirMenu}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <Bell className="h-[18px] w-[18px]" />

                {notificacionesNoLeidas.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-zinc-950">
                    {notificacionesNoLeidas.length > 99
                      ? "99+"
                      : notificacionesNoLeidas.length}
                  </span>
                )}
              </button>

              {menuAbierto && (
                <>
                  <button
                    type="button"
                    aria-label="Cerrar notificaciones"
                    onClick={() => setMenuAbierto(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="fixed left-3 right-3 top-[84px] z-50 max-h-[calc(100dvh-100px)] overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-black/10 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/50 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-[min(92vw,390px)] sm:max-h-none">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
                      <div>
                        <p className="font-semibold text-zinc-950 dark:text-white">
                          Notificaciones
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {notificacionesNoLeidas.length === 0
                            ? "No tenés notificaciones nuevas"
                            : `${notificacionesNoLeidas.length} sin leer`}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {notificacionesNoLeidas.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void marcarTodoComoLeido()}
                            disabled={procesando || eliminando}
                            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-blue-500 transition hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            {procesando ? "..." : "Leídas"}
                          </button>
                        )}

                        {esEdduActual && notificaciones.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void eliminarNotificacionesEddu()}
                            disabled={eliminando || procesando}
                            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {eliminando ? "..." : "Eliminar"}
                          </button>
                        )}
                      </div>
                    </div>

                    {notificacionesRecientes.length === 0 ? (
                      <div className="px-5 py-10 text-center">
                        <Bell className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-700" />
                        <p className="mt-3 text-sm font-medium text-zinc-950 dark:text-white">
                          Todavía no hay notificaciones
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          La actividad importante aparecerá acá.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-[calc(100dvh-225px)] overflow-y-auto overscroll-contain sm:max-h-[420px]">
                        {notificacionesRecientes.map((notificacion) => {
                          const Icono = obtenerIcono(notificacion.tipo);

                          return (
                            <button
                              key={`${notificacion.empresaId}-${notificacion.id}`}
                              type="button"
                              onClick={() => void marcarComoLeida(notificacion)}
                              className="flex w-full gap-3 border-b border-zinc-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-zinc-50 dark:border-zinc-900 dark:hover:bg-zinc-900/70"
                            >
                              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
                                <Icono className="h-4 w-4" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="truncate text-sm font-medium text-zinc-950 dark:text-white">
                                    {notificacion.titulo || "Notificación"}
                                  </p>

                                  {!notificacion.leida && (
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" />
                                  )}
                                </div>

                                <p className="mt-1 text-[11px] font-medium text-blue-500 dark:text-blue-400">
                                  {notificacion.empresaNombre}
                                </p>

                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                                  {notificacion.descripcion
                                    ? textoConFechasLegibles(notificacion.descripcion)
                                    : "Nueva actividad registrada."}
                                </p>

                                <p className="mt-2 text-[11px] text-zinc-400 dark:text-zinc-600">
                                  {formatearFecha(
                                    notificacion.createdAt ||
                                      notificacion.updatedAt
                                  )}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {empresaActualId && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuAbierto(false);
                          window.location.href = `/empresas/${empresaActualId}/notificaciones`;
                        }}
                        className="w-full border-t border-zinc-200 px-4 py-3 text-center text-sm font-medium text-blue-500 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-blue-400 dark:hover:bg-zinc-900"
                      >
                        Ver todas las notificaciones
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {Boolean(empresaActualId) && (
              <button
                type="button"
                aria-label="Abrir menú del negocio"
                title="Menú"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent("ndi-ai:open-mobile-sidebar")
                  );
                  setTemaAbierto(false);
                  setMenuAbierto(false);
                  setPerfilAbierto(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white md:hidden"
              >
                <Menu className="h-[19px] w-[19px]" />
              </button>
            )}

            <div className="relative ml-0 md:ml-1">
              <button
                type="button"
                aria-label="Abrir menú de perfil"
                aria-expanded={perfilAbierto}
                onClick={abrirMenuPerfil}
                className="group flex h-11 items-center gap-2 rounded-2xl border border-zinc-200 bg-white py-1.5 pl-1.5 pr-2 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
                  {inicialUsuario}
                </div>

                <div className="hidden min-w-0 text-left md:block">
                  <p className="max-w-36 truncate text-xs font-semibold text-zinc-950 dark:text-white lg:max-w-44">
                    {nombreUsuario}
                  </p>
                  <p className="mt-0.5 max-w-36 truncate text-[10px] font-medium text-zinc-500 lg:max-w-44">
                    {etiquetaRol}
                  </p>
                </div>

                <ChevronDown
                  className={`hidden h-4 w-4 text-zinc-400 transition-transform md:block ${
                    perfilAbierto ? "rotate-180" : ""
                  }`}
                />
              </button>

              {perfilAbierto && (
                <>
                  <button
                    type="button"
                    aria-label="Cerrar menú de perfil"
                    onClick={() => setPerfilAbierto(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="absolute right-0 z-50 mt-3 w-[min(88vw,280px)] overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl shadow-black/10 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/50">
                    <div className="rounded-xl bg-zinc-50 px-3 py-3 dark:bg-zinc-900">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-sm font-bold text-white dark:bg-white dark:text-zinc-950">
                          {inicialUsuario}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">
                            {nombreUsuario}
                          </p>
                          {emailUsuario && (
                            <p className="mt-0.5 truncate text-xs text-zinc-500">
                              {emailUsuario}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
                        <span className="text-zinc-500">Rol actual</span>
                        <span className="rounded-lg bg-blue-500/10 px-2 py-1 font-semibold text-blue-600 dark:text-blue-400">
                          {etiquetaRol}
                        </span>
                      </div>
                    </div>

                    <div className="mt-1 space-y-1">
                      <Link
                        href="/perfil"
                        onClick={() => setPerfilAbierto(false)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <UserRound className="h-4 w-4" />
                        Mi perfil
                      </Link>

                      <button
                        type="button"
                        onClick={() => void cerrarSesion()}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 transition hover:bg-red-500/10 dark:text-red-400"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed right-4 top-24 z-[70] w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-2xl border border-blue-500/30 bg-white shadow-2xl shadow-black/10 dark:bg-zinc-950 dark:shadow-black/60">
          <div className="flex gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bell className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {toast.titulo}
              </p>

              <p className="mt-1 text-xs font-medium text-blue-500 dark:text-blue-400">
                {toast.empresaNombre}
              </p>

              <p className="mt-1 line-clamp-2 text-sm leading-5 text-zinc-600 dark:text-zinc-400">
                {toast.mensaje}
              </p>
            </div>

            <button
              type="button"
              aria-label="Cerrar aviso"
              onClick={() => setToast(null)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function obtenerIcono(
  tipo?: TipoNotificacion
): ComponentType<{ className?: string }> {
  if (tipo === "mensaje") {
    return MessageCircle;
  }

  if (tipo === "humano") {
    return UserRound;
  }

  if (tipo === "lead") {
    return Sparkles;
  }

  if (tipo === "plan") {
    return CircleAlert;
  }

  return Bell;
}

function formatearFecha(timestamp?: Timestamp) {
  if (!timestamp) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp.toDate());
}