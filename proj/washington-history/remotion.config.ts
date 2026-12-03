import {configureVideoProject} from '../../remotion.shared';
import {Config} from '@remotion/cli/config';

configureVideoProject();
Config.setChromiumOpenGlRenderer('angle');
