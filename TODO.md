# TODO

[ ] Refactor obtención de divisiones a provider
[ ] Obtener nombre de división para la página de AdminGroupPlayerList
[ ] season_division_context eliminar
[ ] refactor popup selectors in Match GameManagement
[ ] refactor popup selectors in AdminMatches

# T8 - Playoffs

[x] Generar matches manualmente
[x] Adaptar pantalla de matches a BO5
[ ] Quitar del SummaryCard los partidos de playoff (o marcarlos diferente)
[ ] Bug selección de grupo
[ ] Página playoff (¿modelo link pages para mostrar enlaces relacionados?)

[ ] (back) Generar automáticamente playoff

# Otras mejoras

[ ] Securizar endpoints admin
[ ] Backend server como variable de entorno
[ ] Refactor página partido
[ ] Recargar elo de todos los jugadores
[ ] Mi perfil: histórico temporadas
[ ] Admin tournament: front -> crear grupos, generar partidos, publish_matches_by_league_day...
[ ] Provider aplicación con listado de torneos
[ ] Caché listado de torneos
[ ] Admin Home: mostrar listado de tournaments para poder administrarlos
[ ] Pedir info comunidad autónoma
[ ] Añadir lista de streamers
[ ] Mi perfil: links redes sociales. Rol streamer
[ ] Admin: curr. elo, max elo, avg., games last 30 days, account age, nº games
[ ] Contenido liga (info) desde back (tipo aoe2.gg)
[ ] Admin tournament: creación/edición divisiones
[ ] Admin groups -> gestionar jugadores por grupo (mostrar solo jugadores sin grupo; ahora se muestra todos)
[ ] Migración generación de grupos y divisiones de forma automática
[ ] Migrar front a MUI X
[ ] Link tutorial de mapas

# T9

## Pre-registros

[x] Crear nueva temporada
[x] Opciones de Admin con nueva temporada
[x] Habilitar registros nueva temporada
[x] Aviso mínimo de 10 partidas
[x] Home Hall of fame genérica
[x] Actualizar estado de la temporada y cerrar inscripciones automáticamente
[x] Actualizar reglas

# Pre-temporada

[x] Creación de grupos (ver con Sigme)
[ ] Subir recs
[ ] Comprimir recs

# Deuda técnica

[ ] Actualizar textos registro con las fechas automáticamente
[ ] Abrir/cerrar registros basándose en los milestones

# Deuda técnica

[ ] Al crear temporada en AdminTournaments, que no se actualice cada vez que se escribe en un input. Esperar 1-2 segundos sin escribir o perder el foco del campo
[ ] En el proceso de registro, cargar las fechas dinámicamente de la info de tournament
[ ] A la información del torneo añadir la url del logo
[ ] Info de los drafts en api tournament en lugar de en constantes
[ ] Estrategia de ir liberando mapas automáticamente
