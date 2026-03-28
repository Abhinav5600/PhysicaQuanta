import Plotly from 'plotly.js-dist-min';
import factoryModule from 'react-plotly.js/factory';

// Handle CJS default export interop
const createPlotlyComponent = factoryModule.default || factoryModule;
const Plot = createPlotlyComponent(Plotly);
export default Plot;
