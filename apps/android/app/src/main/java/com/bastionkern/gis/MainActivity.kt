package com.bastionkern.gis

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.mapbox.maps.MapView
import com.mapbox.maps.Style
import com.mapbox.maps.MapboxOptions
import com.mapbox.maps.plugin.locationcomponent.location

private val Ink = Color(0xFF23364D)
private val Teal = Color(0xFF3E7C78)
private val Canvas = Color(0xFFF6F4EF)
private const val STYLE_URI = "mapbox://styles/alfredobernal2004/cmw5u5scy010401qpeu7n9yut"

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState)
        check(BuildConfig.MAPBOX_ACCESS_TOKEN.isNotBlank()) { "Set MAPBOX_ACCESS_TOKEN in apps/android/local.properties" }
        MapboxOptions.accessToken = BuildConfig.MAPBOX_ACCESS_TOKEN
        window.statusBarColor = android.graphics.Color.rgb(246,244,239)
        setContent { MaterialTheme(colorScheme = lightColorScheme(primary = Teal, background = Canvas)) { MapScreen() } }
    }
}

@Composable private fun MapScreen() {
    var is3D by remember { mutableStateOf(true) }
    var locate by remember { mutableStateOf(false) }
    val pitch by animateFloatAsState(if (is3D) 55f else 0f, label = "camera pitch")
    Box(Modifier.fillMaxSize()) {
        AndroidViewMap(locate = locate, pitch = pitch, modifier = Modifier.fillMaxSize())
        Column(Modifier.align(Alignment.TopEnd).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Surface(shape = RoundedCornerShape(16.dp), shadowElevation = 8.dp, color = Color.White.copy(alpha = .92f)) {
                Column {
            TextButton(onClick = { is3D = !is3D; BastionAnalytics.capture("map_3d_toggled", mapOf("enabled" to is3D)) }, contentPadding = PaddingValues(14.dp)) { Text(if (is3D) "◇  3D" else "▱  2D", color = Ink) }
            TextButton(onClick = { locate = true; BastionAnalytics.capture("location_tracking_started") }, contentPadding = PaddingValues(14.dp)) { Text("◎", color = Teal) }
                }
            }
        }
        Surface(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(14.dp), shape = RoundedCornerShape(20.dp), color = Color.White.copy(alpha = .94f), shadowElevation = 12.dp) {
            Column(Modifier.padding(18.dp)) {
                Text("BASTION-KERN", style = MaterialTheme.typography.labelLarge, color = Teal)
                Text("Geospatial intelligence", style = MaterialTheme.typography.titleLarge, color = Ink)
                Text("Official event feeds appear here when connected", color = Ink.copy(alpha = .68f))
            }
        }
    }
}

@Composable private fun AndroidViewMap(locate: Boolean, pitch: Float, modifier: Modifier = Modifier) {
    androidx.compose.ui.viewinterop.AndroidView(modifier = modifier, factory = { context ->
        MapView(context).also { mapView -> mapView.mapboxMap.loadStyleUri(STYLE_URI) { if (locate) mapView.location.updateSettings { enabled = true } }
            mapView.mapboxMap.setCamera(com.mapbox.maps.CameraOptions.Builder().center(com.mapbox.geojson.Point.fromLngLat(1.5218,42.5063)).zoom(13.2).pitch(pitch.toDouble()).bearing(-12.8).build())
        }
    }, update = { mapView -> mapView.mapboxMap.setCamera(com.mapbox.maps.CameraOptions.Builder().pitch(pitch.toDouble()).build()); if (locate) mapView.location.updateSettings { enabled = true } })
}
