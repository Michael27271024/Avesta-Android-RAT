Imports System.Threading
Imports Avesta_Android_RAT.SN.Sockets.Avesta.Client

Namespace SN
    Public Class PassData
        Public Sub New(ParametersClient As SocketClient, ParametersByte As Byte())
            Me.wait = False
            Me.WaitSignal = New ManualResetEvent(False)
            Try
                Me.client = ParametersClient
                Me.byte_0 = ParametersByte
            Catch ex As Exception
            End Try
        End Sub

        Public wait As Boolean

        ' F-41: kernel wait handle — the reader thread parks on this instead of a 1ms busy-wait.
        Public WaitSignal As ManualResetEvent

        Public byte_0 As Byte()

        Public client As SocketClient
    End Class
End Namespace