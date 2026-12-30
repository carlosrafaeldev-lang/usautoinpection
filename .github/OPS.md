# Operacion: preview, rollback, versiones, backups (Fase 2 D, 2026-12-30)

## Deploy
Push a `main` -> workflow `static.yml` -> GitHub Pages tras Cloudflare.
La CI (`ci.yml`) corre en paralelo y NO bloquea el deploy. Convertirla
en compuerta = branch protection con required check `ci` (decision del
dueno: hoy varios agentes publican directo a main con parent esperado).

## Preview antes de publicar
1. Rama `preview/<tema>` con el cambio; abrir PR: la CI corre sola.
2. Preview visual sin tocar produccion: servir la carpeta local
   (`python3 -m http.server`) o Cloudflare Pages preview si se conecta
   el repo (decision del dueno, gratis). GitHub Pages no da preview
   por rama en este plan.
3. Publicar = merge/push a `main` verificando antes que HEAD no se
   movio (parent esperado) y que los assets nuevos ya responden 200
   antes de apuntar paginas a ellos (leccion track 404 cacheado).

## Rollback
- Sitio: `git revert <commit-malo>` y push a `main` (deploy automatico,
  ~1-2 min). Nunca force-push: hay agentes concurrentes.
- Asset borrado por error: revert del commit que lo borro; ojo con el
  404 cacheado en Cloudflare (purgar esa URL o renombrar el asset).
- Worker `usautoinspection-booking`: Cloudflare guarda versiones;
  rollback en dashboard Workers > Deployments, o redesplegar la copia
  fuente versionada. Anotar hash/fecha de cada deploy del worker.
- D1 `usauto-vin-orders` (VIN_DB): Time Travel (bookmark verificado
  2026-12-30) restaura a un punto anterior; export SQL completo
  probado el mismo dia (2.4 MB, 10 tablas). Export programado: falta
  destino privado (el repo es publico: JAMAS subir el export como
  artefacto de Actions). Opciones: bucket R2 privado + secreto en
  GitHub (dueno), o cron local con el conector Cloudflare.

## Version unica de assets
Fuente: `tools/site-shell.json` + `pagina-web/fase2/site_shell.py`
(apply_shell). Los generadores importan, nunca incrustan header/CSS.
La CI avisa (no rompe) si hay skew de CSS/track/retention entre
paginas o contra site-shell.json. Al subir version: asset nuevo
primero, verificar 200, despues paginas, y retirar el viejo solo
cuando ninguna pagina (incl. delivery/ y sample-report/) lo referencie.

## Observabilidad
- `uptime.yml`: ping cada 30 min a /, /book/, /contact/, sitemap y
  worker /inspection/pay=410. Run rojo = email de GitHub al dueno.
- Alertas de email_status='failed' / volumen UNVERIFIED: viven en el
  worker (maintenance()), fuera de este repo; pendiente de su dueno.
- DMARC p=none desde 2026-12-30 (rua al Gmail del negocio; sin
  autorizacion de reportes en gmail.com la mayoria no llegara: para
  recibirlos hace falta buzon propio o servicio de reportes, decision
  del dueno). Subir a quarantine/reject tras 2-4 semanas limpias.
