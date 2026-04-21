import { Module } from "asab_webui_components";

import { TableScreen } from './TableScreen.jsx';
import { DetailScreen } from './DetailScreen.jsx';
import { MyPokemonScreen } from './MyPokemonScreen.jsx';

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

		app.Router.addRoute({
			path: "/my-pokemon",
			end: false,
			name: 'Pokemon for today',
			component: MyPokemonScreen,
		});

		app.Navigation.addItem({
			name: "Table",
			icon: 'bi bi-table',
			url: "/",
		});

		app.Navigation.addItem({
			name: "Pokemon for today",
			icon: 'bi bi-stars',
			url: "/my-pokemon",
		});
	}
}
