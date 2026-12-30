package ar.ritmo.fitness

import androidx.activity.result.ActivityResultLauncher
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Mass
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import kotlin.math.roundToInt

@CapacitorPlugin(name = "RitmoHealthConnect")
class RitmoHealthConnectPlugin : Plugin() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var pendingPermCall: PluginCall? = null
    private lateinit var permissionLauncher: ActivityResultLauncher<Set<String>>

    private val permissions: Set<String> = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getWritePermission(StepsRecord::class),
        HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class),
        HealthPermission.getWritePermission(ActiveCaloriesBurnedRecord::class),
        HealthPermission.getReadPermission(TotalCaloriesBurnedRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(DistanceRecord::class),
        HealthPermission.getReadPermission(ExerciseSessionRecord::class),
        HealthPermission.getWritePermission(ExerciseSessionRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(WeightRecord::class),
        HealthPermission.getWritePermission(WeightRecord::class)
    )

    override fun load() {
        super.load()
        val contract = PermissionController.createRequestPermissionResultContract()
        permissionLauncher = activity.registerForActivityResult(contract) { granted ->
            val call = pendingPermCall
            pendingPermCall = null
            if (call != null) {
                val res = JSObject()
                res.put("granted", granted.containsAll(permissions) || granted.isNotEmpty())
                call.resolve(res)
            }
        }
    }

    @PluginMethod
    fun checkAvailability(call: PluginCall) {
        val status = HealthConnectClient.getSdkStatus(context)
        val res = JSObject()
        res.put("available", status == HealthConnectClient.SDK_AVAILABLE)
        res.put(
            "sdkStatus",
            when (status) {
                HealthConnectClient.SDK_AVAILABLE -> "AVAILABLE"
                HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "UPDATE_REQUIRED"
                else -> "UNAVAILABLE"
            }
        )
        call.resolve(res)
    }

    @PluginMethod
    fun requestHealthPermissions(call: PluginCall) {
        val status = HealthConnectClient.getSdkStatus(context)
        if (status != HealthConnectClient.SDK_AVAILABLE) {
            call.reject("Health Connect no disponible en este teléfono.")
            return
        }
        val client = HealthConnectClient.getOrCreate(context)
        scope.launch {
            try {
                val granted = client.permissionController.getGrantedPermissions()
                if (granted.containsAll(permissions)) {
                    val res = JSObject()
                    res.put("granted", true)
                    call.resolve(res)
                } else {
                    pendingPermCall = call
                    activity.runOnUiThread {
                        permissionLauncher.launch(permissions)
                    }
                }
            } catch (e: Exception) {
                call.reject("Error verificando permisos: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun readDailyMetrics(call: PluginCall) {
        val dateStr = call.getString("date") ?: LocalDate.now().toString()
        val client = HealthConnectClient.getOrCreate(context)

        scope.launch {
            try {
                val date = LocalDate.parse(dateStr)
                val zone = ZoneId.systemDefault()
                val startOfDay = date.atStartOfDay(zone).toInstant()
                val endOfDay = date.plusDays(1).atStartOfDay(zone).toInstant()
                val range = TimeRangeFilter.between(startOfDay, endOfDay)

                val agg = client.aggregate(
                    AggregateRequest(
                        metrics = setOf(
                            StepsRecord.COUNT_TOTAL,
                            ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL,
                            TotalCaloriesBurnedRecord.ENERGY_TOTAL,
                            DistanceRecord.DISTANCE_TOTAL,
                            HeartRateRecord.BPM_AVG,
                            HeartRateRecord.BPM_MIN,
                            HeartRateRecord.BPM_MAX
                        ),
                        timeRangeFilter = range
                    )
                )

                val steps = agg[StepsRecord.COUNT_TOTAL] ?: 0L
                val activeCal = (agg[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories ?: 0.0).roundToInt()
                val totalCal = (agg[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.inKilocalories ?: 0.0).roundToInt()
                val distanceMeters = agg[DistanceRecord.DISTANCE_TOTAL]?.inMeters ?: 0.0
                val distanceKm = ((distanceMeters / 1000.0) * 100.0).roundToInt() / 100.0
                val hrAvg = (agg[HeartRateRecord.BPM_AVG] ?: 0L).toInt()
                val hrMin = (agg[HeartRateRecord.BPM_MIN] ?: 0L).toInt()
                val hrMax = (agg[HeartRateRecord.BPM_MAX] ?: 0L).toInt()

                val workouts = client.readRecords(
                    ReadRecordsRequest(ExerciseSessionRecord::class, timeRangeFilter = range)
                ).records.size

                val sleepRecords = client.readRecords(
                    ReadRecordsRequest(
                        SleepSessionRecord::class,
                        timeRangeFilter = TimeRangeFilter.between(
                            startOfDay.minusSeconds(12 * 3600),
                            endOfDay
                        )
                    )
                ).records
                val sleepHours = if (sleepRecords.isNotEmpty()) {
                    val totalMin = sleepRecords.sumOf {
                        (it.endTime.epochSecond - it.startTime.epochSecond) / 60.0
                    }
                    ((totalMin / 60.0) * 10.0).roundToInt() / 10.0
                } else {
                    0.0
                }

                val res = JSObject()
                res.put("date", dateStr)
                res.put("steps", steps)
                res.put("activeCalories", activeCal)
                res.put("totalCalories", totalCal)
                res.put("heartRateAvg", hrAvg)
                res.put("heartRateResting", hrMin)
                res.put("heartRateMax", hrMax)
                res.put("distanceKm", distanceKm)
                res.put("sleepHours", sleepHours)
                res.put("workoutsLogged", workouts)
                call.resolve(res)
            } catch (e: Exception) {
                call.reject("Error al leer Health Connect: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun writeExerciseSession(call: PluginCall) {
        val title = call.getString("title") ?: "Entrenamiento RitmoAR"
        val calories = call.getDouble("caloriesBurned") ?: 260.0
        val startIso = call.getString("startTimeIso") ?: Instant.now().minusSeconds(3000).toString()
        val endIso = call.getString("endTimeIso") ?: Instant.now().toString()

        val client = HealthConnectClient.getOrCreate(context)
        scope.launch {
            try {
                val start = Instant.parse(startIso)
                val end = Instant.parse(endIso)
                val offset = ZoneOffset.systemDefault().rules.getOffset(start)

                val session = ExerciseSessionRecord(
                    startTime = start,
                    startZoneOffset = offset,
                    endTime = end,
                    endZoneOffset = offset,
                    exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING,
                    title = title
                )
                val calRecord = ActiveCaloriesBurnedRecord(
                    startTime = start,
                    startZoneOffset = offset,
                    endTime = end,
                    endZoneOffset = offset,
                    energy = Energy.kilocalories(calories)
                )
                client.insertRecords(listOf(session, calRecord))

                val res = JSObject()
                res.put("saved", true)
                call.resolve(res)
            } catch (e: Exception) {
                call.reject("No se pudo guardar sesión en Health Connect: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun writeWeightRecord(call: PluginCall) {
        val weightKg = call.getDouble("weightKg") ?: return call.reject("Peso inválido")
        val dateIso = call.getString("dateIso") ?: Instant.now().toString()

        val client = HealthConnectClient.getOrCreate(context)
        scope.launch {
            try {
                val time = Instant.parse(dateIso)
                val offset = ZoneOffset.systemDefault().rules.getOffset(time)
                val record = WeightRecord(
                    time = time,
                    zoneOffset = offset,
                    weight = Mass.kilograms(weightKg)
                )
                client.insertRecords(listOf(record))
                val res = JSObject()
                res.put("saved", true)
                call.resolve(res)
            } catch (e: Exception) {
                call.reject("No se pudo registrar el peso: ${e.message}")
            }
        }
    }
}
