# TODO

[ ] Refactor obtención de divisiones a provider
[ ] Obtener nombre de división para la página de AdminGroupPlayerList
[ ] season_division_context eliminar
[ ] refactor popup selectors in Match GameManagement
[ ] refactor popup selectors in AdminMatches

# T8 - Registro

[x] Admin registrations: tras guardado botón se queda en "GUARDADOS!!!"
[x] Admin registrations: añadir gestión de comentarios
[x] Admin registrations: ver comentarios temporada anterior
[x] Admin registrations: añadir reg conditions
[x] Admin registrations: añadir gestión de clan
[x] Registro en nueva temporada (incluir parámetro temporada) (Usuario guest)
[x] Registro en nueva temporada (incluir parámetro temporada) (Usuario logueado)
[x] Tras registro. Solicitar aoe2ProfileId si no lo tiene
[x] Mi perfil: histórico partidos por temporada 7
[ ] Mi perfil: registro temporada
[x] Actualizar logo
[x] Calendario en móvil
[x] Página de donaciones
[x] Página info Temporada 8
[x] Página Hall of Fame
[x] Mi perfil: actualizar info
[x] Listado de inscritos
[x] Menú que se oculta
[x] Actualizar favicon
[x] Admin registrations: usar parámetro en url para gestionar distintos torneos
[x] Registro: exigir aoe2ProfileId
[x] Registro: Seleccionar clan

# T8 - Inicio liga

[x] Admin groups -> gestionar jugadores por grupo
[x] Página división-grupo (mostrar clasificación)
[x] Admin tournament: generar partidos, ...
[x] Página división-grupo (mostrar histórico partidos) -> revisar iconos si funcionan bien
[x] Admin tournament: publish_matches_by_league_day
[x] Página partido
[x] Mejoras pag partido: link grupo, estado FINISHED
[x] Revisar clasificación se actualiza bien al terminar partidos
[x] Admin players grupo
[x] Calendario de partidos Home
[x] Mejoras pag partido (admin): gestión AW
[x] Mi perfil: histórico partidos por temporada 8
[x] Cargar partidos en Calendario Home (configuración)
[x] Admin: Crear grupos de cada división con un click
[x] Admin: Publicar partidos por jornada
[x] Aviso subir recs al canal de discord

# T8 - Otros

[x] Admin: Publicar jornada general tournament
[x] Buscador de players
[x] Mostrar clan en PlayerProfileCard
[x] Restyling Perfil de usuario
[x] Cargar usuarios T7, T6, T5, T4
[x] Bug mostrar lan en PlayerProfileCard para matches
[x] Bug clasificación criterio #05 duelos directos
[x] Bug sesión expirada
[ ] Streamers
[ ] Quiniela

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
