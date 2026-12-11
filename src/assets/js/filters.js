( function() {
	const form = document.getElementById( 'filters' );
	if ( ! form ) return;

	const fields = [ 'continent', 'gender', 'age' ];
	const cards = [ ...document.querySelectorAll( '[data-competitions]' ) ];
	const seasons = [ ...document.querySelectorAll( '[data-season]' ) ];
	const count = document.getElementById( 'filter-count' );
	const empty = document.getElementById( 'filter-empty' );

	function values() {
		return Object.fromEntries( fields.map( name => [ name, form.elements[ name ].value ] ) );
	}

	function matches( card, filter ) {
		if ( filter.continent && card.dataset.continent !== filter.continent ) return false;
		if ( ! filter.gender && ! filter.age ) return true;
		// Gender and age must match the same competition
		return card.dataset.competitions.trim().split( ' ' ).some( competition => {
			const [ gender, age ] = competition.split( '-' );
			return ( ! filter.gender || gender === filter.gender ) && ( ! filter.age || age === filter.age );
		} );
	}

	function apply() {
		const filter = values();
		let shown = 0;
		cards.forEach( card => {
			card.hidden = ! matches( card, filter );
			if ( ! card.hidden ) shown++;
		} );
		seasons.forEach( season => {
			const visible = season.querySelector( '[data-competitions]:not([hidden])' ) !== null;
			season.hidden = ! visible;
			const link = document.querySelector( `[data-season-link="${ season.dataset.season }"]` );
			if ( link ) link.hidden = ! visible;
		} );
		const filtered = fields.some( name => filter[ name ] );
		count.textContent = filtered ? `Showing ${ shown } of ${ cards.length } tournaments` : `Showing all ${ cards.length } tournaments`;
		empty.hidden = shown > 0;

		const params = new URLSearchParams();
		fields.forEach( name => { if ( filter[ name ] ) params.set( name, filter[ name ] ); } );
		const query = params.toString();
		history.replaceState( null, '', location.pathname + ( query ? `?${ query }` : '' ) + location.hash );
	}

	function clear() {
		form.reset();
		apply();
	}

	const params = new URLSearchParams( location.search );
	fields.forEach( name => {
		const select = form.elements[ name ];
		const value = params.get( name );
		if ( value && [ ...select.options ].some( option => option.value === value ) ) select.value = value;
	} );

	form.addEventListener( 'change', apply );
	form.addEventListener( 'reset', () => setTimeout( apply ) );
	document.getElementById( 'filter-clear' ).addEventListener( 'click', clear );

	form.hidden = false;
	apply();
} )();
