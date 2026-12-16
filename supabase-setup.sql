-- ============================================================
-- EJECUTAR ESTO EN: supabase.com → Tu proyecto → SQL Editor
-- ============================================================

-- 1. Crear tabla de citas
CREATE TABLE IF NOT EXISTS public.citas (
  id           bigserial PRIMARY KEY,
  created_at   timestamptz DEFAULT now(),
  nombre       text NOT NULL,
  telefono     text NOT NULL,
  email        text,
  servicio_id  text NOT NULL,
  servicio_nom text NOT NULL,
  precio       integer NOT NULL,
  fecha        date NOT NULL,
  hora         text NOT NULL,
  nota         text,
  estado       text DEFAULT 'pendiente'
               CHECK (estado IN ('pendiente','confirmada','completada','cancelada')),
  canal        text DEFAULT 'pwa'
);

-- 2. Activar seguridad por filas
ALTER TABLE public.citas ENABLE ROW LEVEL SECURITY;

-- 3. Permitir INSERT público (pacientes agendando)
CREATE POLICY "insert_publica" ON public.citas
  FOR INSERT TO anon WITH CHECK (true);

-- 4. Permitir SELECT (PWA e historial)
CREATE POLICY "select_publica" ON public.citas
  FOR SELECT TO anon USING (true);

-- 5. Permitir UPDATE de estado (panel doctora)
CREATE POLICY "update_estado" ON public.citas
  FOR UPDATE TO anon USING (true);

-- 6. Permitir DELETE (panel doctora)
CREATE POLICY "delete_publica" ON public.citas
  FOR DELETE TO anon USING (true);

-- ✅ Verificar:
SELECT * FROM public.citas ORDER BY created_at DESC LIMIT 10;
