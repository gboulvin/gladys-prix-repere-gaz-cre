# Prix repère gaz (CRE)

El precio de referencia mensual del gas publicado por la CRE (regulador francés de la energía), para la zona GRDF (alrededor del 95 % de los clientes residenciales). Sirve para compararlo con su oferta de gas o seguir las ofertas indexadas. Solo Francia, acceso en la nube, sin cuenta ni clave de API.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Prix repère gaz (CRE)** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor y añada el dispositivo **Gas reference price (CRE)** desde la lista de descubrimiento.

## Configuración

- **Intervalo de consulta (horas)**: con qué frecuencia se consulta la página de la CRE (la tarifa cambia una vez al mes). Por defecto 6.
- **Consumo anual (kWh)**: lo usa el widget para estimar la factura anual de calefacción. Por defecto 12000.
- Botón **Probar la conexión con la CRE**: descarga la tarifa y muestra el periodo leído.

## Uso

El dispositivo tiene seis sensores de solo lectura, en euros y con historial: precio medio por kWh (con y sin IVA) y cuota anual (con IVA) para **calefacción** y para **cocina / agua caliente**.

## Escenas y paneles

- **Disparador «Nuevo precio de referencia»**: se activa una vez cuando la CRE publica un mes nuevo. Variables: `period` (AAAA-MM), `heating_price` y `cooking_price` (€/kWh con IVA). No se activa en el primer arranque.
- **Acción «Actualizar el precio de referencia»**: descarga la tarifa al momento. Salidas: `period`, `heating_price`, `cooking_price`.
- **Widget «Precio de referencia del gas»**: periodo, precios de calefacción y cocina, estimación anual de calefacción y botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-prix-repere-gaz-cre/issues).
