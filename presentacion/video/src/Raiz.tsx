import { Composition } from 'remotion'
import { Video } from './Video'
import { DURACION_TOTAL, FPS } from './guion'

export const Raiz = () => (
  <Composition
    id="Pulso"
    component={Video}
    durationInFrames={DURACION_TOTAL}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ subtitulos: true, musica: true }}
  />
)
