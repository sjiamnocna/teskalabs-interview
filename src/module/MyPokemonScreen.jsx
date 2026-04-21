import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Col,
	Container,
	Row,
	Spinner,
} from 'reactstrap';

const POKEMON_ENDPOINT = 'https://pokeapi.co/api/v2/pokemon';
const MAX_POKEMON_ID = 1025;

/**
 * Generate random unique pokemon IDs
 *
 * @param {number} count - Number of ids to generate
 * @returns {number[]} - Random unique ids
 */
function randomIds(count) {
	const ids = new Set();
	while (ids.size < count) {
		ids.add(Math.floor(Math.random() * MAX_POKEMON_ID) + 1);
	}
	return [...ids];
}

/**
 * Convert text to title case
 *
 * @param {string} text - Text to format
 * @returns {string} - Formatted text
 */
function toTitle(text) {
	if (!text) {
		return '';
	}
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Fetch pokemon detail by id
 *
 * @param {number} id - Pokemon id
 * @returns {Promise<Object>} - Pokemon detail
 */
async function fetchPokemon(id) {
	const response = await fetch(`${POKEMON_ENDPOINT}/${id}`);
	if (!response.ok) {
		throw new Error(`Failed to load pokemon (${response.status})`);
	}

	const payload = await response.json();
	return {
		id: payload.id,
		name: payload.name,
		height: payload.height,
		weight: payload.weight,
		image: payload.sprites?.other?.['official-artwork']?.front_default || payload.sprites?.front_default,
		types: (payload.types || []).map((item) => item.type?.name).filter(Boolean),
	};
}

/**
 * My Pokemon screen component
 *
 * @returns {React.ReactNode} - My Pokemon screen
 */
export function MyPokemonScreen() {
	const { t } = useTranslation();
	const [isLoading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [featuredPokemon, setFeaturedPokemon] = useState(null);
	const [galleryPokemons, setGalleryPokemons] = useState([]);
	const [activeIndex, setActiveIndex] = useState(0);

	/**
	 * Load random pokemon content
	 *
	 * @returns {Promise<void>} - Resolves when loading finishes
	 */
	const loadPokemons = async () => {
		setLoading(true);
		setError('');

		try {
			const ids = randomIds(4);
			const pokemons = await Promise.all(ids.map((id) => fetchPokemon(id)));
			setFeaturedPokemon(pokemons[0] || null);
			setGalleryPokemons(pokemons.slice(1));
			setActiveIndex(0);
		} catch (e) {
			setError(e.message || t('Training|Failed to load pokemon data'));
			setFeaturedPokemon(null);
			setGalleryPokemons([]);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadPokemons();
	}, []);

	const galleryItems = useMemo(() => (
		galleryPokemons.map((pokemon) => ({
			key: pokemon.id,
			src: pokemon.image,
			altText: toTitle(pokemon.name),
			caption: `#${pokemon.id} ${toTitle(pokemon.name)}`,
			meta: `${t('Training|Types')}: ${pokemon.types.map(toTitle).join(', ') || t('General|No data')}`,
		}))
	), [galleryPokemons, t]);

	/**
	 * Go to next carousel item
	 */
	const next = () => {
		if (galleryItems.length === 0) {
			return;
		}
		const nextIndex = activeIndex === galleryItems.length - 1 ? 0 : activeIndex + 1;
		setActiveIndex(nextIndex);
	};

	/**
	 * Go to previous carousel item
	 */
	const previous = () => {
		if (galleryItems.length === 0) {
			return;
		}
		const nextIndex = activeIndex === 0 ? galleryItems.length - 1 : activeIndex - 1;
		setActiveIndex(nextIndex);
	};

	/**
	 * Go to selected carousel item
	 *
	 * @param {number} newIndex - Target index
	 */
	const goToIndex = (newIndex) => {
		setActiveIndex(newIndex);
	};

	return (
		<Container className="h-100">
			<Card className="mb-3">
				<CardHeader className="d-flex justify-content-between align-items-center">
					<span className="d-inline-flex align-items-center fw-semibold">
						<i className="bi bi-stars me-2" aria-hidden="true" />
						{t('Training|My Pokemon')}
					</span>
					<Button color="primary" size="sm" onClick={loadPokemons} disabled={isLoading}>
						<i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
						{t('Training|Randomize')}
					</Button>
				</CardHeader>
				<CardBody>
					{isLoading && (
						<div className="text-center py-4">
							<Spinner />
						</div>
					)}

					{!isLoading && error && (
						<div className="text-danger">{error}</div>
					)}

					{!isLoading && !error && featuredPokemon && (
						<Row className="align-items-center g-3">
							<Col md="4" className="text-center">
								<img
									src={featuredPokemon.image}
									alt={toTitle(featuredPokemon.name)}
									style={{ width: '220px', maxWidth: '100%' }}
								/>
							</Col>
							<Col md="8">
								<h3 className="mb-2">
									#{featuredPokemon.id} {toTitle(featuredPokemon.name)}
								</h3>
								<div><strong>{t('Training|Types')}:</strong> {featuredPokemon.types.map(toTitle).join(', ') || t('General|No data')}</div>
								<div><strong>{t('Training|Height')}:</strong> {featuredPokemon.height}</div>
								<div><strong>{t('Training|Weight')}:</strong> {featuredPokemon.weight}</div>
							</Col>
						</Row>
					)}
				</CardBody>
			</Card>

			<Card>
				<CardHeader>
					<span className="d-inline-flex align-items-center fw-semibold">
						<i className="bi bi-images me-2" aria-hidden="true" />
						{t('Training|Pokemon gallery')}
					</span>
				</CardHeader>
				<CardBody>
					{galleryItems.length > 0 ? (
						<div className="position-relative">
							<div className="text-center py-3">
								<img
									src={galleryItems[activeIndex].src}
									alt={galleryItems[activeIndex].altText}
									style={{ width: '220px', maxWidth: '100%' }}
								/>
							</div>
							<div className="text-center fw-semibold">
								{galleryItems[activeIndex].caption}
							</div>
							<div className="text-center text-muted mb-3">
								{galleryItems[activeIndex].meta}
							</div>
							<div className="d-flex justify-content-center gap-2 mb-3">
								{galleryItems.map((item, index) => (
									<button
										type="button"
										key={item.key}
										className={`btn btn-sm ${index === activeIndex ? 'btn-primary' : 'btn-outline-primary'}`}
										onClick={() => goToIndex(index)}
									>
										{index + 1}
									</button>
								))}
							</div>
							<div className="d-flex justify-content-between">
								<Button color="outline-secondary" size="sm" onClick={previous}>
									<i className="bi bi-chevron-left me-1" aria-hidden="true" />
									{t('General|Back')}
								</Button>
								<Button color="outline-secondary" size="sm" onClick={next}>
									{t('General|Continue')}
									<i className="bi bi-chevron-right ms-1" aria-hidden="true" />
								</Button>
							</div>
						</div>
					) : (
						<div className="text-muted">{t('General|No data')}</div>
					)}
				</CardBody>
			</Card>
		</Container>
	);
}
