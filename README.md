# Web site Liga Española AoE2

## To Do

- Selector liga/playoff
- Admin playoff

## Changelog

### 5.1.0

- Login
- Profile page
- Admin page

### 1.3.0

- Admin page "featured games"

### 1.2.0

- Filter by name/discord on players list
- Get players from backend

### 1.1.0

- Featured games

### 1.0.0

- Season 3 info
- Players list
- About us

## Available Scripts

In the project directory, you can run:

### `npm install`

Prepare the project to be running

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm run build`

Builds the app for production to the `build` folder (`cross-env CI=false react-scripts build`), compatible with Windows PowerShell, Linux, macOS, and Netlify.

### `npm test`

Runs the Jest test runner. In Windows PowerShell, run `$env:CI="true"; npm test -- src/utils/` for non-interactive execution; on Linux/macOS use `npm test -- --watchAll=false`.

## Variables de entorno

Las URLs de frontend y backend se leen desde variables de entorno `REACT_APP_*` en `src/utils/serverConfig.js` (re-exportadas desde `src/utils/constants.js`), con fallback automático a producción si no están definidas:

- `REACT_APP_BACKEND_URL` (por defecto `https://lea-be-3-b751e0637183.herokuapp.com`)
- `REACT_APP_FRONTEND_URL` (por defecto `https://ligaespanolaaoe2.netlify.app`)

Para desarrollo local contra un backend propio, copia `.env.example` a `.env.local` (ignorado por Git) y descomenta las URLs locales. En Netlify, configura ambas variables en **Site configuration → Environment variables**.

Boton abrir inscripciones

```
<div className="links">
          <ButtonModern
            text="Inscribete"
            link="/inscripcion-t5"
            marginTop="0"
            fontSize="1.8em"
          />
        </div>
```
