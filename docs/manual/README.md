# Manual de uso de DoctorMaíz

Fuente en LaTeX, capturas de pantalla y PDF del manual de uso de la app DoctorMaíz para Android.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `manual_usuario.tex` | Fuente del manual |
| `manual_usuario.pdf` | Manual compilado (19 páginas) |
| `build_manual.bat` | Compilación desde Windows cmd |
| `build_manual.ps1` | Compilación desde PowerShell |
| `img/` | Logo y capturas de pantalla |

## Capturas

Tomadas en un emulador de Pixel 6 Pro, a 1080 x 2340.

| Archivo en `img/` | Pantalla |
| --- | --- |
| `app_icon.png` | Logo de la app |
| `pixel4_home_top.png` | Inicio sin cuenta |
| `map_screen.png` | Final de la pantalla de inicio, con el mapa vacío |
| `camera_help.png` | Ayuda de la cámara |
| `pixel4_camera.png` | Cámara |
| `pixel4_detail_scan.png` | Resultado |
| `pixel4_detail_accordion.png` | Tarjeta «¿Qué hacer?» |
| `pixel4_history.png` | Historial |
| `pixel4_contribute.png` | Ayúdenos con sus fotos |
| `pixel4_contribute_confirm.png` | Confirmación antes de enviar una foto |
| `pixel4_profile.png` | Perfil con una cuenta de prueba |
| `pixel4_profile_guest.png` | Perfil sin cuenta |
| `pixel4_login.png` | Iniciar sesión |
| `pixel4_register.png` | Crear cuenta |

## Cómo compilar

Se necesita `pdflatex` (MiKTeX o TeX Live) con el paquete `atkinson`, que aporta la tipografía Atkinson Hyperlegible.

Desde cmd:

```cmd
docs\manual\build_manual.bat
```

Desde PowerShell:

```powershell
./docs/manual/build_manual.ps1
```

A mano, con dos pasadas para el índice:

```bash
cd docs/manual
pdflatex -interaction=nonstopmode manual_usuario.tex
pdflatex -interaction=nonstopmode manual_usuario.tex
```
