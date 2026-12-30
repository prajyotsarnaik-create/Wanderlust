
        let mapToken = MAP_TOKEN;
        let coordinate = coordinates;
        mapboxgl.accessToken = mapToken;

        const map = new mapboxgl.Map({
        container: 'map', // container ID
        style: 'mapbox://styles/mapbox/streets-v12',
        center: coordinate, // starting position [lng, lat]
        zoom: 9 // starting zoom
    });


const marker = new mapboxgl.Marker({ color: "red" })
    .setLngLat(coordinate)
    .setPopup(new mapboxgl.Popup({offset:25}).setHTML("<h5>Welcome to Wanderlust</h5>"))
    .addTo(map);