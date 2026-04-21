import { Module } from "asab_webui_components";

import { TableScreen } from './TableScreen.jsx';
import { DetailScreen } from './DetailScreen.jsx';

/**
 * Contains router configurations for the application
 * 
 * @extends {Module}
 * @param {Object} app - Application instance
 * @param {string} name - Module name
 * 
 * @returns {TableApplicationModule} - Table application module
 */
export default class TableApplicationModule extends Module {
	constructor(app) {
		super(app, "TableApplicationModule");

		app.Router.addRoute({
			path: "/",
			end: false,
			name: 'Table',
			component: TableScreen,
		});

		app.Router.addRoute({
			path: "/detail/:id",
			end: false,
			name: 'Detail',
			component: DetailScreen,
		});

		app.Navigation.addItem({
			name: "Table",
			icon: 'bi bi-table',
			url: "/",
		});
	}
}
