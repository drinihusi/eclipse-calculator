/* global d3 */
(function() {
    const width = 900;
    const height = 520;
    const svg = d3.select('#map');
    const projection = d3.geoNaturalEarth1()
        .fitSize([width, height], {type: 'Sphere'});
    const path = d3.geoPath(projection);

    const g = svg.append('g');

    // Zoom and pan
    svg.call(d3.zoom()
        .scaleExtent([1, 8])
        .on('zoom', (event) => g.attr('transform', event.transform)));

    Promise.all([
        d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'),
        d3.json('/api/eclipses/')
    ]).then(([world, eclipses]) => {
        const countries = topojson.feature(world, world.objects.countries);

        g.append('path')
            .attr('d', path({type: 'Sphere'}))
            .attr('fill', '#0b132b');

        g.append('g')
            .selectAll('path')
            .data(countries.features)
            .enter()
            .append('path')
            .attr('d', path)
            .attr('fill', '#1c2541')
            .attr('stroke', '#3a506b')
            .attr('stroke-width', 0.5);

        // Draw eclipse paths
        const eclipseGroup = g.append('g').attr('class', 'eclipse-paths');
        eclipseGroup.selectAll('path')
            .data(eclipses.features)
            .enter()
            .append('path')
            .attr('d', path)
            .attr('fill', 'rgba(255,165,0,0.25)')
            .attr('stroke', 'orange')
            .attr('stroke-width', 1.5)
            .append('title')
            .text(d => `${d.properties.name || 'Eclipse'} — ${d.properties.date || ''}`);

        const resultEl = document.getElementById('result');
        document.getElementById('checkBtn').addEventListener('click', () => {
            const lat = parseFloat(document.getElementById('lat').value);
            const lon = parseFloat(document.getElementById('lon').value);
            if (Number.isNaN(lat) || Number.isNaN(lon)) {
                resultEl.textContent = 'Enter valid latitude and longitude values.';
                resultEl.className = 'result warn';
                return;
            }
            const point = [lon, lat];
            const containing = eclipses.features.filter(f => window.pointInGeoJSONPolygon(point, f.geometry));
            if (containing.length > 0) {
                const names = containing.map(f => `${f.properties.name || 'Eclipse'} (${f.properties.date || 'date TBA'})`).join(', ');
                resultEl.textContent = `Inside path of totality for: ${names}`;
                resultEl.className = 'result ok';
            } else {
                resultEl.textContent = 'Outside the path of totality for listed eclipses.';
                resultEl.className = 'result err';
            }

            // Add marker
            g.selectAll('.check-point').remove();
            g.append('circle')
                .attr('class', 'check-point')
                .attr('r', 4)
                .attr('fill', '#ffcc00')
                .attr('stroke', '#333')
                .attr('transform', `translate(${projection(point)})`);
        });
    }).catch((err) => {
        console.error('Failed to load data', err);
        const resultEl = document.getElementById('result');
        resultEl.textContent = 'Failed to load base data. Check your connection.';
        resultEl.className = 'result err';
    });
})();


