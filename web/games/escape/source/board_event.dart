part of escape;

class BoardEvent extends Event {
  static const String Explosion = 'Explosion';
  static const String Unlocked = 'Unlocked';
  static const String Finalized = 'Finalized';
  static const String Timeouted = 'Timeouted';

  final Map<String, dynamic> info;

  BoardEvent(String type, Map<String, dynamic>? info, [bool bubbles = false])
    : info = info ?? const {},
      super(type, bubbles);
}
