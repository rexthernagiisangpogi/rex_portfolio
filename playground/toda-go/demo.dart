/// The web demo's stand-ins for Firebase, push notifications and GPS. Everything stays in the
/// visitor's page: no account is created and nothing is sent to TODA-GO's real database.
/// Every person here is made up.
library;

import 'dart:async';
import 'dart:math' as math;

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:fake_cloud_firestore/fake_cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_auth_mocks/firebase_auth_mocks.dart';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _toda = 'NATODA';
const _home = GeoPoint(11.5621, 124.4012);

final FirebaseFirestore demoDb = FakeFirebaseFirestore();

final _passenger = MockUser(uid: 'demo-passenger', email: 'passenger@example.com', displayName: 'Sample Passenger');
final _driver = MockUser(uid: 'demo-driver', email: 'driver@example.com', displayName: 'Sample Driver');

/// Signs in the sample account for the side of the app that's open, whatever is typed.
class DemoAuth extends MockFirebaseAuth {
  DemoAuth({super.signedIn, super.mockUser});

  final _changes = StreamController<User?>.broadcast();
  late final _relay = super.authStateChanges().listen(_changes.add);

  /// Like Firebase, every new listener hears who is signed in straight away.
  @override
  Stream<User?> authStateChanges() {
    _relay;
    return Stream<User?>.multi((listener) {
      listener.add(currentUser);
      final sub = _changes.stream.listen(listener.add);
      listener.onCancel = sub.cancel;
    });
  }

  @override
  Future<UserCredential> signInWithEmailAndPassword({required String email, required String password}) {
    mockUser = email.toLowerCase().contains('driver') ? _driver : _passenger;
    return super.signInWithEmailAndPassword(email: email, password: password);
  }
}

final String? _as = Uri.base.queryParameters['as'];
final FirebaseAuth demoAuth = DemoAuth(
  signedIn: _as != null,
  mockUser: _as == 'driver' ? _driver : _passenger,
);

final scaffoldMessenger = GlobalKey<ScaffoldMessengerState>();

Timestamp _ago(Duration d) => Timestamp.fromDate(DateTime.now().subtract(d));

Future<void> startDemo() async {
  // The tutorial stays one tap away, behind the ? button.
  final prefs = await SharedPreferences.getInstance();
  await prefs.setBool('onboarding_completed_passenger', true);
  await prefs.setBool('onboarding_completed_driver', true);

  final users = demoDb.collection('users');
  await users.doc('demo-passenger').set({
    'name': 'Sample Passenger',
    'email': 'passenger@example.com',
    'phone': '0900 000 0001',
    'userType': 'passenger',
    'role': 'regularPassenger',
    'averagePassengerRating': 4.8,
    'passengerRatingCount': 6,
  });
  await users.doc('demo-driver').set({
    'name': 'Sample Driver',
    'email': 'driver@example.com',
    'phone': '0900 000 0002',
    'userType': 'driver',
    'role': 'standardDriver',
    'licenseNumber': 'N00-00-000000',
    'vehicleInfo': 'Blue tricycle, body no. 00',
    'toda': _toda,
    'averageDriverRating': 4.5,
    'driverRatingCount': 2,
  });

  const riders = [
    ('rider-1', 'Ana Sample', 'Naval public market', 11.5662, 124.4122, 2),
    ('rider-2', 'Ben Sample', 'Biliran Province State University', 11.5560, 124.4215, 1),
    ('rider-3', 'Carla Sample', 'Naval port', 11.5688, 124.4256, 3),
  ];
  final pickups = demoDb.collection('pickups');
  for (final (i, (id, name, to, lat, lng, count)) in riders.indexed) {
    await users.doc(id).set({
      'name': name,
      'email': '$id@example.com',
      'phone': '0900 000 001$i',
      'userType': 'passenger',
      'role': 'regularPassenger',
      'averagePassengerRating': 4.7,
      'passengerRatingCount': 3 + i,
    });
    await pickups.doc('ride-10$i').set({
      'passengerId': id,
      'passengerEmail': '$id@example.com',
      'toda': _toda,
      'count': count,
      'destination': to,
      'location': GeoPoint(lat, lng),
      'timestamp': _ago(Duration(minutes: 2 + i * 3)),
      'status': 'waiting',
      'paymentMethod': i.isEven ? 'cash' : 'gcash',
      'paymentStatus': i.isEven ? 'cash' : 'pending',
    });
  }
  // One finished ride each, so History and Ratings have something to show.
  await pickups.doc('ride-090').set({
    'passengerId': 'demo-passenger',
    'passengerEmail': 'passenger@example.com',
    'driverId': 'demo-driver',
    'toda': _toda,
    'count': 2,
    'destination': 'Naval public market',
    'location': _home,
    'timestamp': _ago(const Duration(days: 1)),
    'status': 'completed',
    'paymentMethod': 'cash',
    'paymentStatus': 'cash',
    'driver_rating': 5.0,
    'driver_rating_comment': 'Safe and on time.',
  });
  for (final (i, (by, stars, words)) in [
    ('demo-passenger', 5.0, 'Safe and on time.'),
    ('rider-1', 4.0, 'Friendly driver.'),
  ].indexed) {
    await demoDb.collection('ratings').add({
      'pickupId': i == 0 ? 'ride-090' : 'ride-08$i',
      'raterId': by,
      'ratedUserId': 'demo-driver',
      'rating': stars,
      'comment': words,
      'ratingType': 'driver_rating',
      'timestamp': _ago(Duration(days: 1 + i)),
    });
  }
  _driveForVisitors();
}

/// The other side of a ride: when the visitor books one, a pretend driver answers it, and
/// replies to their messages.
void _driveForVisitors() {
  final taken = <String>{};
  demoDb
      .collection('pickups')
      .where('passengerId', isEqualTo: 'demo-passenger')
      .snapshots()
      .listen((rides) {
    for (final ride in rides.docs) {
      if (ride.data()['status'] != 'waiting' || !taken.add(ride.id)) continue;
      _take(ride.reference);
    }
  });
}

Future<void> _take(DocumentReference<Map<String, dynamic>> ride) async {
  Future<bool> step(int seconds, String status, String news) async {
    await Future<void>.delayed(Duration(seconds: seconds));
    final now = (await ride.get()).data()?['status'];
    if (now == 'cancelled') return false;
    await ride.update({'status': status, 'driverId': 'demo-driver'});
    notify(news);
    return true;
  }

  Future<void> say(String text) => ride.collection('messages').add({
        'text': text,
        'senderId': 'demo-driver',
        'senderType': 'driver',
        'timestamp': FieldValue.serverTimestamp(),
      });

  if (!await step(5, 'onTheWay', 'Driver is on the way')) return;
  await say('Hello! I am on my way.');
  var seen = 0;
  final replies = ['Okay, noted!', 'I will be there in a few minutes.', 'Thank you!'];
  final chat = ride.collection('messages').snapshots().listen((messages) async {
    final mine = messages.docs.where((m) => m.data()['senderId'] == 'demo-passenger').length;
    if (mine <= seen) return;
    seen = mine;
    await Future<void>.delayed(const Duration(seconds: 2));
    await say(replies[(seen - 1) % replies.length]);
  });
  if (await step(25, 'arrived', 'Driver has arrived')) {
    await step(25, 'completed', 'Ride completed. You can rate it in History.');
  }
  await Future<void>.delayed(const Duration(minutes: 2));
  await chat.cancel();
}

void notify(String text) => scaffoldMessenger.currentState?.showSnackBar(
      SnackBar(content: Text(text), duration: const Duration(seconds: 3)),
    );

/// Stands in for the phone's GPS: everyone starts in Naval, Biliran, where the demo's drivers
/// are. The visitor's real location is never asked for.
class DemoGeo {
  static Future<bool> isLocationServiceEnabled() async => true;
  static Future<LocationPermission> checkPermission() async => LocationPermission.whileInUse;
  static Future<LocationPermission> requestPermission() async => LocationPermission.whileInUse;
  static Future<Position> getCurrentPosition({LocationAccuracy? desiredAccuracy}) async => Position(
        latitude: _home.latitude + (math.Random().nextDouble() - 0.5) * 0.0004,
        longitude: _home.longitude,
        timestamp: DateTime.now(),
        accuracy: 5,
        altitude: 0,
        altitudeAccuracy: 0,
        heading: 0,
        headingAccuracy: 0,
        speed: 0,
        speedAccuracy: 0,
      );
}

/// Push notifications need Google's servers, so the demo shows them inside the app instead.
class NotificationService {
  static final NotificationService _instance = NotificationService._();
  factory NotificationService() => _instance;
  NotificationService._();

  Future<void> initialize({BuildContext? context}) async {}
  Future<void> subscribeToTodaTopic(String toda) async {}
  Future<void> unsubscribeFromTodaTopic(String toda) async {}
  Future<void> subscribeToPickupTopic(String pickupId) async {}
  Future<void> unsubscribeFromPickupTopic(String pickupId) async {}
  Future<void> enqueueDriverNotificationForToda({
    required String toda,
    required String pickupId,
    required String title,
    required String body,
    Map<String, String>? data,
  }) async {}
  Future<void> enqueuePassengerNotificationForPickup({
    required String pickupId,
    required String title,
    required String body,
    Map<String, String>? data,
  }) async {}
}

class PushNotificationService {
  static Future<void> initialize() async {}
}
