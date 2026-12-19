/**
 * Link internal yang menerima href hasil link() (sudah berisi base path) dan bernavigasi tanpa reload
 * lewat React Router. Href non-internal ("#faq", mailto:, https://sumberdev.com) dirender sebagai <a> biasa.
 *   <AppLink href={link('/dashboard/orders')} className="...">{teks}</AppLink>
 */
import { Link } from 'react-router';
import { toRoute } from '../utils/paths.js';

export default function AppLink({ href, children, ...rest }) {
	const to = toRoute(href);
	if (to == null) {
		return (
			<a href={href} {...rest}>
				{children}
			</a>
		);
	}
	return (
		<Link to={to} {...rest}>
			{children}
		</Link>
	);
}
