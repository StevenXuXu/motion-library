import {Config} from '@remotion/cli/config';
import {configureVideoProject} from '../../remotion.shared';

configureVideoProject();
Config.setVideoImageFormat('png');
Config.setPixelFormat('yuv420p');
