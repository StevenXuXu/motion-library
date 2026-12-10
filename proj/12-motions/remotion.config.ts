import {Config} from '@remotion/cli/config';
import {configureVideoProject} from '../../remotion.shared';

configureVideoProject();
Config.setConcurrency(6);
Config.setPixelFormat('yuv420p');
