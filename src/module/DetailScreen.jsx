import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Card, CardBody, CardHeader, Container, Spinner } from 'reactstrap';
import { DateTime } from 'asab_webui_components';

const DETAIL_ENDPOINT = 'https://devtest.teskalabs.com/detail';
const TIMESTAMP_FIELDS = new Set(['created', 'last_sign_in']);
const FIELD_ORDER = [
	'username',
	'email',
	'address',
	'phone_number',
	'created',
	'last_sign_in',
	'ip_address',
	'mac_address',
];
const FIELD_LABELS = {
	username: 'Training|Username',
	email: 'Training|Email',
	address: 'Training|Address',
	phone_number: 'Training|Phone number',
	created: 'Training|Created',
	last_sign_in: 'Training|Last sign in',
	ip_address: 'Training|IP address',
	mac_address: 'Training|MAC address',
};

/**
 * Get label from key
 * 
 * @param {string} key - Key to get label from
 * @param {Function} t - Translation function
 * @returns {string} - Label from key
 */
function labelFromKey(key, t) {
	const translationKey = FIELD_LABELS[key];
	if (translationKey) {
		return t(translationKey);
	}

	return key
		.replace(/_/g, ' ')
		.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Render detail value
 * 
 * @param {string} key - Field key
 * @param {unknown} value - Field value
 * @param {Function} t - Translation function
 * 
 * @returns {React.ReactNode} - Rendered value
 */
function renderValue(key, value, t) {
	if (value == null || value === '') {
		return t('General|No data');
	}

	if (TIMESTAMP_FIELDS.has(key) && Number.isFinite(Number(value))) {
		return <DateTime value={Number(value) * 1000} />;
	}

	if (typeof value === 'object') {
		return <code>{JSON.stringify(value)}</code>;
	}

	return String(value);
}

/**
 * Detail screen component
 * 
 * @returns {React.ReactNode} - Detail screen component
 */
export function DetailScreen() {
	const { t } = useTranslation();
	const { id } = useParams();
	const [detail, setDetail] = useState(null);
	const [isLoading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		let isMounted = true;

		/**
		 * Load detail data from API
		 * 
		 * @returns {Promise<void>} - Resolves after state update
		 */
		const loadDetail = async () => {
			setLoading(true);
			setError('');

			try {
				const response = await fetch(`${DETAIL_ENDPOINT}/${id}`);
				if (!response.ok) {
					throw new Error(t('Training|Failed to load detail ({{status}})', { status: response.status }));
				}

				const payload = await response.json();
				if (isMounted) {
					setDetail(payload);
				}
			} catch (e) {
				if (isMounted) {
					setError(e.message || t('General|Something went wrong'));
					setDetail(null);
				}
			} finally {
				if (isMounted) {
					setLoading(false);
				}
			}
		};

		loadDetail();

		return () => {
			isMounted = false;
		};
	}, [id, t]);

	const entries = useMemo(() => {
		const source = detail || {};
		const knownEntries = FIELD_ORDER
			.filter((key) => Object.prototype.hasOwnProperty.call(source, key))
			.map((key) => [key, source[key]]);
		const remainingEntries = Object.entries(source)
			.filter(([key]) => key !== 'id' && !FIELD_ORDER.includes(key));

		return [...knownEntries, ...remainingEntries];
	}, [detail]);

	return (
		<Container className='h-100'>
			<Card>
				<CardHeader>
					<span className="d-inline-flex align-items-center fw-semibold">
						<Link
							to="/"
							className="text-decoration-none px-2 py-1 rounded-1 d-inline-flex align-items-center"
							style={{
								border: '1px solid #dbeafe',
								backgroundColor: '#eff6ff',
								color: '#1f2937',
							}}
						>
							<i className="bi bi-people-fill me-1" aria-hidden="true" />
							{t('Training|Users')}
						</Link>
						<i className="bi bi-chevron-right mx-1" aria-hidden="true" style={{ color: '#374151' }} />
						<span
							className="px-2 py-1 rounded-1 d-inline-flex align-items-center"
							style={{
								border: '1px solid #dbeafe',
								backgroundColor: '#eff6ff',
								color: '#374151',
							}}
						>
							<i className="bi bi-person-vcard me-1" aria-hidden="true" />
							{t('Training|Detail')}
						</span>
						<i className="bi bi-chevron-right mx-1" aria-hidden="true" style={{ color: '#374151' }} />
						<span
							className="px-2 py-1 rounded-1 d-inline-flex align-items-center"
							style={{
								border: '1px solid #dbeafe',
								backgroundColor: '#eff6ff',
								color: '#4b5563',
							}}
						>
							<i className="bi bi-hash me-1" aria-hidden="true" />
							{id}
						</span>
					</span>
				</CardHeader>
				<CardBody>
					{isLoading && (
						<div className="text-center py-3">
							<Spinner />
						</div>
					)}

					{!isLoading && error && (
						<div className="text-danger">{error}</div>
					)}

					{!isLoading && !error && (
						<Card>
							<CardBody className="py-2">
								{entries.map(([key, value]) => (
									<div
										key={key}
										className="d-flex align-items-start justify-content-between py-2 border-bottom"
									>
										<div className="text-muted pe-3">
											{labelFromKey(key, t)}:
										</div>
										<div className="text-end flex-grow-1 text-break">
											{renderValue(key, value, t)}
										</div>
									</div>
								))}
							</CardBody>
						</Card>
					)}
				</CardBody>
			</Card>
		</Container>
	);
}
