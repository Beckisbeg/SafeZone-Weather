import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import config from './config.js';

// Swagger definition
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WeatherHealth API',
      version: '1.0.0',
      description: 'API documentation for WeatherHealth application',
      license: {
        name: 'MIT',
        url: 'https://spdx.org/licenses/MIT.html',
      },
      contact: {
        name: 'WeatherHealth Support',
        url: 'https://weatherhealth.example.com',
        email: 'support@weatherhealth.example.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.PORT}/api`,
        description: 'Development server',
      },
    ],
    security: [
      {
        bearerAuth: [],
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/models/*.js'], // Paths to files containing annotations
};

const specs = swaggerJsdoc(options);

// Setup swagger middleware
const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, { explorer: true }));
};

export default setupSwagger;
