#!/usr/bin/env bash
# B2: content API, and the React app reading from it. Run from the main project folder.
set -euo pipefail

[ -f backend/src/main/java/com/brandkigali/backend/repository/ProjectRepository.java ] && [ -f frontend/src/sections/Work.jsx ] || { echo "Run this from the main folder, after B1."; exit 1; }
mkdir -p backend/src/main/java/com/brandkigali/backend/web frontend/src/lib frontend/src/hooks

cat > backend/src/main/java/com/brandkigali/backend/web/ContentController.java <<'B2_EOF'
package com.brandkigali.backend.web;

import com.brandkigali.backend.repository.ClientRepository;
import com.brandkigali.backend.repository.ProjectRepository;
import com.brandkigali.backend.repository.ServiceItemRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, read-only content. Only published rows are returned. */
@RestController
@RequestMapping("/api")
public class ContentController {

    record ProjectView(String id, String title, String summary, String image, String video) { }
    record ServiceView(String name, String category) { }
    record ClientView(String name, String logo) { }

    private final ProjectRepository projects;
    private final ServiceItemRepository services;
    private final ClientRepository clients;

    public ContentController(ProjectRepository projects, ServiceItemRepository services, ClientRepository clients) {
        this.projects = projects;
        this.services = services;
        this.clients = clients;
    }

    @GetMapping("/projects")
    public List<ProjectView> projects() {
        return projects.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(p -> new ProjectView(p.getSlug(), p.getTitle(), p.getSummary(), p.getImageUrl(), p.getVideoUrl()))
                .toList();
    }

    @GetMapping("/services")
    public List<ServiceView> services() {
        return services.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(s -> new ServiceView(s.getName(), s.getCategory()))
                .toList();
    }

    @GetMapping("/clients")
    public List<ClientView> clients() {
        return clients.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(c -> new ClientView(c.getName(), c.getLogoUrl()))
                .toList();
    }
}
B2_EOF

cat > backend/src/main/java/com/brandkigali/backend/config/SecurityConfig.java <<'B2_EOF'
package com.brandkigali.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    // Anyone may read the content. Everything else stays locked until B3 and B4.
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/projects", "/api/services", "/api/clients").permitAll()
                .anyRequest().authenticated());
        return http.build();
    }
}
B2_EOF

cat > frontend/src/lib/api.js <<'B2_EOF'
// In development Vite forwards /api to Spring Boot (see vite.config.js)
const BASE = import.meta.env.VITE_API_URL ?? ''

export async function getJson(path, signal) {
  const response = await fetch(`${BASE}${path}`, { signal })
  if (!response.ok) throw new Error(`${path} returned ${response.status}`)
  return response.json()
}
B2_EOF

cat > frontend/src/hooks/useContent.js <<'B2_EOF'
import { useEffect, useState } from 'react'
import { getJson } from '../lib/api'

// Content from the API. If the backend is unreachable, the local copy is shown.
export function useContent(path, fallback) {
  const [state, setState] = useState({ data: fallback, loading: true })

  useEffect(() => {
    const controller = new AbortController()
    let left = false
    const timeout = setTimeout(() => controller.abort(), 6000)

    getJson(path, controller.signal)
      .then((data) => setState({ data, loading: false }))
      .catch((error) => {
        if (left) return
        console.warn('Showing local content:', error.message)
        setState({ data: fallback, loading: false })
      })
      .finally(() => clearTimeout(timeout))

    return () => {
      left = true
      clearTimeout(timeout)
      controller.abort()
    }
  }, [path, fallback])

  return state
}
B2_EOF

cat > frontend/vite.config.js <<'B2_EOF'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
B2_EOF

cat > frontend/src/components/work/Coverflow.jsx <<'B2_EOF'
import { useEffect, useRef, useState } from 'react'
import Skeleton from '../ui/Skeleton'

const TINTS = ['from-[#1d5a50]', 'from-[#a32a0a]', 'from-[#5d6b25]']
const OFFSETS = [0, 210, 350, 420] // px from the center, by distance

export default function Coverflow({ items, loading = false }) {
  const [current, setCurrent] = useState(0)
  const ready = !loading
  const [width, setWidth] = useState(() => window.innerWidth)
  const start = useRef(null)
  const count = items.length
  const spread = Math.min(1, width / 800)

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth)
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])

  const go = (step) => setCurrent((c) => (c + step + count) % count)

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') go(-1)
    if (e.key === 'ArrowRight') go(1)
  }

  const onPointerUp = (e) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
  }

  return (
    <div
      id="stage" tabIndex={0} aria-busy={!ready} role="group" aria-roledescription="carousel" aria-label="Selected work"
      className="relative z-20 h-[540px] cursor-grab touch-pan-y select-none overflow-hidden [perspective:1400px]"
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.target.closest('button')) return
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { start.current = null }}
    >
      {items.map((item, i) => {
        let offset = (i - current + count) % count
        if (offset > count / 2) offset -= count
        const d = Math.abs(offset)
        const x = Math.sign(offset) * (OFFSETS[d] ?? 420) * spread

        return (
          <article
            key={item.id} aria-hidden={d > 0}
            className={`absolute left-1/2 top-4 flex h-[510px] w-[min(290px,70vw)] -translate-x-1/2 flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br to-timber to-70% p-6 text-jonquil transition-all duration-600 ease-spring motion-reduce:transition-none ${TINTS[i % TINTS.length]}`}
            style={{
              transform: `translateX(${x}px) translateZ(${-d * 90}px) rotateY(${offset * 16}deg)`,
              zIndex: 10 - d,
              opacity: d > 2 ? 0 : 1,
              filter: d ? `blur(${d * 1.5}px) saturate(.7) brightness(${1 - d * 0.12})` : 'none',
            }}
          >
            {item.image && <img src={item.image} alt="" draggable="false" className="absolute inset-0 size-full object-cover" />}
            {item.video && d === 0 && <video src={item.video} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />}
            <div className={`relative ${item.image || item.video ? '-m-6 bg-timber/80 p-6' : ''}`}>
              {ready ? (
                <>
                  <h3 className="text-2xl">{item.title}</h3>
                  <p className="mt-2">{item.summary}</p>
                </>
              ) : (
                <>
                  <Skeleton className="h-7 w-3/4" />
                  <Skeleton className="mt-3 h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-2/3" />
                </>
              )}
            </div>
          </article>
        )
      })}
      {[[-1, 'left-[max(4px,calc(50%-440px))]', '‹', 'Previous project'], [1, 'right-[max(4px,calc(50%-440px))]', '›', 'Next project']].map(([step, side, icon, label]) => (
        <button
          key={label} type="button" aria-label={label} onClick={() => go(step)}
          className={`absolute ${side} top-1/2 z-20 size-13 -translate-y-1/2 cursor-pointer rounded-full bg-white text-3xl text-scarlet shadow-lg`}
        >
          {icon}
        </button>
      ))}
      <p className="sr-only" aria-live="polite">{items[current]?.title}</p>
    </div>
  )
}
B2_EOF

cat > frontend/src/sections/Work.jsx <<'B2_EOF'
import { clients } from '../data/clients'
import { projects } from '../data/projects'
import Heading from '../components/ui/Heading'
import Coverflow from '../components/work/Coverflow'
import { useContent } from '../hooks/useContent'

export default function Work() {
  const work = useContent('/api/projects', projects)
  const trusted = useContent('/api/clients', clients)

  return (
    <section id="work" className="section">
      <Heading>Selected work</Heading>
      <Coverflow items={work.data} loading={work.loading} />
      <h3 className="relative z-20 mt-12 text-3xl">Trusted by leading organizations</h3>
      <ul id="clients" className="mt-4 flex flex-wrap gap-3">
        {trusted.data.map((c) => (
          <li key={c.name} className="relative z-20 rounded-full border-2 border-fg bg-bg px-4 py-2 font-display font-bold">{c.name}</li>
        ))}
      </ul>
    </section>
  )
}
B2_EOF

cat > frontend/src/sections/Services.jsx <<'B2_EOF'
import { categories, services } from '../data/services'
import { useContent } from '../hooks/useContent'
import Heading from '../components/ui/Heading'
import PillTabs from '../components/ui/PillTabs'

export default function Services({ query, category, onCategory }) {
  const { data } = useContent('/api/services', services)
  const text = query.trim().toLowerCase()
  const shown = data.filter((s) => (category === 'All' || s.category === category) && s.name.toLowerCase().includes(text))

  return (
    <section id="services" className="section">
      <Heading>What we do</Heading>
      <PillTabs tabs={categories} active={category} onChange={onCategory} />
      <ul id="list">
        {shown.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-4 border-b border-fg py-3 font-display text-xl font-bold sm:text-2xl">
            <span className="relative z-20">{s.name}</span>
            <span className="relative z-20 text-sm">{s.category}</span>
          </li>
        ))}
        {!shown.length && <li className="py-3 font-display text-xl font-bold"><span className="relative z-20">No service matches. Try “brand”.</span></li>}
      </ul>
    </section>
  )
}
B2_EOF

echo "Done. Restart the backend, then run: cd frontend && npm run dev"
