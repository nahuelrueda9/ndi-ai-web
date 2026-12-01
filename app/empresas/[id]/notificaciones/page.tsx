"use client";

import {
  Bell,
  CheckCheck,
  CircleAlert,
  MessageCircle,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  doc,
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
import { useParams, useRouter } from "next/navigation";

import { db } from "@/lib/firebase";

const EMPRESA_EDDU_ID = "GDZmf3NX15fIDLfEidZl";
const DIAS_ANTIGUEDAD_LIMPIEZA = 7;

type TipoNotificacion =
  | "mensaje"
  | "humano"
  | "lead"
  | "plan"
  | "sistema";

type Notificacion = {
  id: string;
  tipo?: TipoNotificacion;
  titulo?: string;
  descripcion?: string;
  leida?: boolean;
  chatId?: string;
  visitanteId?: string;
  url?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

function extraerFechaDeTexto(texto?: string): string | null {
  if (!texto) return null;
  const coincidencia = texto.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  return coincidencia ? coincidencia[1] : null;
}

export default function NotificacionesPage() {
  const params = useParams();
  const router = useRouter();

  const parametroEmpresa = params.id ?? params.empresaId;

  const empresaId = Array.isArray(parametroEmpresa)
    ? parametroEmpresa[0]
    : (parametroEmpresa as string | undefined);

  const esEdduBarber = empresaId === EMPRESA_EDDU_ID;
  const limpiezaEjecutadaRef = useRef<string | null>(null);

  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [eliminandoTodas, setEliminandoTodas] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (!empresaId) {
      setError("No se encontró la empresa.");
      setCargando(false);
      return;
    }

    const notificacionesQuery = query(
      collection(
        db,
        "companies",
        empresaId,
        "notifications"
      ),
      orderBy("createdAt", "desc")
    );

    const cancelar = onSnapshot(
      notificacionesQuery,
      (snapshot) => {
        const datos = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...(documento.data() as Omit<Notificacion, "id">),
        }));

        setNotificaciones(datos);
        setError("");
        setCargando(false);
      },
      (firebaseError) => {
        console.error(
          "Error al cargar notificaciones:",
          firebaseError
        );

        setError("No se pudieron cargar las notificaciones.");
        setCargando(false);
      }
    );

    return () => cancelar();
  }, [empresaId]);

  // Limpieza automática de notificaciones viejas solo para Eddu Barber
  useEffect(() => {
    if (!empresaId || !esEdduBarber) return;
    if (limpiezaEjecutadaRef.current === empresaId) return;
    limpiezaEjecutadaRef.current = empresaId;

    async function eliminarNotificacionesViejasEddu() {
      if (!empresaId) return;

      try {
        const limiteFecha = new Date(
          Date.now() - DIAS_ANTIGUEDAD_LIMPIEZA * 24 * 60 * 60 * 1000
        );
        const limiteTimestamp = Timestamp.fromDate(limiteFecha);

        const viejasQuery = query(
          collection(db, "companies", empresaId, "notifications"),
          where("createdAt", "<", limiteTimestamp)
        );

        const snapshot = await getDocs(viejasQuery);
        if (snapshot.empty) return;

        const batch = writeBatch(db);
        snapshot.docs.forEach((documento) => {
          batch.delete(documento.ref);
        });

        await batch.commit();
      } catch (firebaseError) {
        console.error(
          "Error al limpiar notificaciones viejas:",
          firebaseError
        );
      }
    }

    void eliminarNotificacionesViejasEddu();
  }, [empresaId, esEdduBarber]);

  const noLeidas = useMemo(
    () =>
      notificaciones.filter(
        (notificacion) => !notificacion.leida
      ).length,
    [notificaciones]
  );

  async function marcarComoLeida(
    notificacion: Notificacion
  ) {
    if (!empresaId || notificacion.leida) {
      abrirNotificacion(notificacion);
      return;
    }

    try {
      await updateDoc(
        doc(
          db,
          "companies",
          empresaId,
          "notifications",
          notificacion.id
        ),
        {
          leida: true,
          leidaAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }
      );

      abrirNotificacion(notificacion);
    } catch (firebaseError) {
      console.error(
        "Error al marcar notificación:",
        firebaseError
      );

      setError("No se pudo actualizar la notificación.");
    }
  }

  async function marcarTodasComoLeidas() {
    if (!empresaId || noLeidas === 0 || procesando || eliminandoTodas) {
      return;
    }

    setProcesando(true);
    setError("");
    setMensaje("");

    try {
      const batch = writeBatch(db);

      notificaciones
        .filter((notificacion) => !notificacion.leida)
        .forEach((notificacion) => {
          const referencia = doc(
            db,
            "companies",
            empresaId,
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
    } catch (firebaseError) {
      console.error(
        "Error al marcar todas como leídas:",
        firebaseError
      );

      setError(
        "No se pudieron marcar todas las notificaciones."
      );
    } finally {
      setProcesando(false);
    }
  }

  async function eliminarTodasLasNotificaciones() {
    if (!empresaId || !esEdduBarber || notificaciones.length === 0 || eliminandoTodas || procesando) {
      return;
    }

    setEliminandoTodas(true);
    setError("");
    setMensaje("");

    try {
      const notifRef = collection(db, "companies", empresaId, "notifications");
      const snapshot = await getDocs(notifRef);

      if (!snapshot.empty) {
        const batch = writeBatch(db);
        snapshot.docs.forEach((documento) => {
          batch.delete(documento.ref);
        });
        await batch.commit();
      }

      setMensaje("Notificaciones eliminadas correctamente.");
    } catch (firebaseError) {
      console.error(
        "Error al eliminar notificaciones:",
        firebaseError
      );

      setError("No se pudieron eliminar las notificaciones.");
    } finally {
      setEliminandoTodas(false);
    }
  }

  function abrirNotificacion(
    notificacion: Notificacion
  ) {
    if (notificacion.url) {
      router.push(notificacion.url);
      return;
    }

    if (notificacion.chatId && empresaId) {
      router.push(
        `/empresas/${empresaId}/conversaciones/${notificacion.chatId}`
      );
      return;
    }

    if (empresaId) {
      const fechaTurno = extraerFechaDeTexto(notificacion.descripcion);
      if (
        fechaTurno ||
        notificacion.tipo === "lead" ||
        notificacion.titulo?.toLowerCase().includes("reserva") ||
        notificacion.titulo?.toLowerCase().includes("turno")
      ) {
        router.push(
          fechaTurno
            ? `/empresas/${empresaId}/agenda?fecha=${fechaTurno}`
            : `/empresas/${empresaId}/agenda`
        );
      }
    }
  }

  if (cargando) {
    return (
      <main className="mx-auto max-w-7xl bg-white p-3 text-zinc-900 dark:bg-zinc-950 dark:text-white sm:p-6">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl sm:p-10">
          <div className="mx-auto h-6 w-6 rounded-full border-2 border-zinc-300 border-t-blue-600 dark:border-zinc-700 sm:h-8 sm:w-8" />

          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 sm:mt-4 sm:text-sm">
            Cargando notificaciones...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl bg-white p-3 text-zinc-900 dark:bg-zinc-950 dark:text-white sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 sm:h-12 sm:w-12 sm:rounded-2xl">
            <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400 sm:h-6 sm:w-6" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
              Notificaciones
            </h1>

            <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-base">
              Actividad reciente de tu empresa.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={marcarTodasComoLeidas}
            disabled={noLeidas === 0 || procesando || eliminandoTodas}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-[9px] font-semibold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-3 sm:text-sm"
          >
            <CheckCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />

            {procesando
              ? "Actualizando..."
              : "Marcar todas como leídas"}
          </button>

          {esEdduBarber && (
            <button
              type="button"
              onClick={eliminarTodasLasNotificaciones}
              disabled={notificaciones.length === 0 || eliminandoTodas || procesando}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[9px] font-semibold text-red-600 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-300 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-3 sm:text-sm"
            >
              <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />

              {eliminandoTodas
                ? "Eliminando..."
                : "Eliminar notificaciones"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-4 sm:grid-cols-3">
        <ResumenCard
          titulo="Total"
          valor={notificaciones.length}
        />

        <ResumenCard
          titulo="Sin leer"
          valor={noLeidas}
        />

        <ResumenCard
          titulo="Leídas"
          valor={notificaciones.length - noLeidas}
        />
      </div>

      {mensaje && (
        <div className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300 sm:mt-6 sm:rounded-2xl sm:p-4 sm:text-sm">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300 sm:mt-6 sm:rounded-2xl sm:p-4 sm:text-sm">
          {error}
        </div>
      )}

      <div className="mt-3 space-y-2 sm:mt-8 sm:space-y-4">
        {notificaciones.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center dark:border-zinc-700 dark:bg-zinc-900/50 sm:rounded-2xl sm:p-12">
            <Bell className="mx-auto h-7 w-7 text-zinc-400 dark:text-zinc-700 sm:h-10 sm:w-10" />

            <h2 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-white sm:mt-4 sm:text-lg">
              Todavía no hay notificaciones
            </h2>

            <p className="mx-auto mt-1 max-w-md text-[10px] leading-4 text-zinc-500 sm:mt-2 sm:text-sm sm:leading-6">
              Los nuevos mensajes, solicitudes de atención
              humana y eventos importantes aparecerán acá.
            </p>
          </div>
        ) : (
          notificaciones.map((item) => {
            const Icono = obtenerIcono(item.tipo);
            const tieneDestino = Boolean(
              item.url ||
                item.chatId ||
                extraerFechaDeTexto(item.descripcion) ||
                item.tipo === "lead" ||
                item.titulo?.toLowerCase().includes("reserva") ||
                item.titulo?.toLowerCase().includes("turno")
            );

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => marcarComoLeida(item)}
                className={[
                  "flex w-full items-start gap-2.5 rounded-xl border p-3 text-left sm:gap-4 sm:rounded-2xl sm:p-5",
                  item.leida
                    ? "border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/70"
                    : "border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/15",
                ].join(" ")}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-950 sm:h-11 sm:w-11 sm:rounded-xl">
                  <Icono className="h-4 w-4 text-blue-600 dark:text-blue-400 sm:h-5 sm:w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <h2 className="truncate text-[11px] font-semibold text-zinc-900 dark:text-white sm:text-base">
                        {item.titulo || "Notificación"}
                      </h2>

                      {!item.leida && (
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${
                            esEdduBarber
                              ? "bg-[#ED192D]"
                              : "bg-blue-600 dark:bg-blue-400"
                          }`}
                        />
                      )}
                    </div>

                    <span className="shrink-0 text-[9px] text-zinc-500 sm:text-xs">
                      {formatearFecha(item.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-[10px] leading-4 text-zinc-600 dark:text-zinc-400 sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-6">
                    {item.descripcion ||
                      "Sin descripción disponible."}
                  </p>

                  {tieneDestino && (
                    <p
                      className={`mt-1.5 text-[9px] font-medium sm:mt-3 sm:text-xs ${
                        esEdduBarber
                          ? "text-[#ED192D]"
                          : "text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      Abrir detalle →
                    </p>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </main>
  );
}

function ResumenCard({
  titulo,
  valor,
}: {
  titulo: string;
  valor: number;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl sm:p-5">
      <p className="text-[9px] text-zinc-500 sm:text-sm">
        {titulo}
      </p>

      <p className="mt-0.5 text-xl font-bold text-zinc-900 dark:text-white sm:mt-2 sm:text-3xl">
        {valor}
      </p>
    </div>
  );
}

function obtenerIcono(tipo?: TipoNotificacion) {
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

function formatearFecha(fecha?: Timestamp) {
  if (!fecha) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha.toDate());
}